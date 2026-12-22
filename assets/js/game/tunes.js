/*
  The Long Road to Dawnspire: the music.

  Twenty tunes. One is Greensleeves, which has been everybody's since
  about 1580. The rest are new.

  The tunes follow the rules that ones people can hum tend to: one short
  idea said again and again, mostly steps, the strong beats on notes of the
  chord, one high point and then a long note to breathe on.

  Each is written twice, bar for bar the same tune. `few` is for three or
  four players: the tune, a second voice, something plucked and a bass.
  `full` is the whole band. There's a third, quieter still, that score.js
  works out from `few`: the tune and one other. The game says how busy
  things are, and sound.js moves between the three without losing its place.

  - The tune goes round the band, eight bars at a time.
  - The second voice sings along or answers when the tune stops for
    breath.
  - The bass walks to where it's going, and stays off the tune's toes.
  - Chords have a note of colour in them, and one now and then that has no
    business in the key.

  The princess has a tune of her own: three steps up, a jump, and a long
  walk back down. The kingdom hums it, the story starts on it, Lord Umber
  has stolen it, and at the end everybody plays it.

  score.js explains the shorthand.
*/

import { song, shelf, play, pad, bass, under, same, thread, answer, beat, bend, jingle, tuneSteps } from "./score.js?v=n6";

export { tuneSteps };

// The same line an octave down or up.
const shift = (text, by) => text.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + by}/`);
const low = (text) => shift(text, -1);
const high = (text) => shift(text, 1);

/* ================ the title: Greensleeves ================ */

const title = () => {
  const A = `c5/4 d/2 e/3 f#/1 e/2 | d/4 b4/2 g/3 a/1 b/2 | c5/4 a4/2 a/3 g#/1 a/2 | b/4 g#/2 e/4 a/2
    | c5/4 d/2 e/3 f#/1 e/2 | d/4 b4/2 g/3 a/1 b/2 | c5/3 b4/1 a/2 g#/3 f#/1 g#/2 | a/12`;
  const B = `g5/6 g/3 f#/1 e/2 | d/4 b4/2 g/3 a/1 b/2 | c5/4 a4/2 a/3 g#/1 a/2 | b/4 g#/2 e/6
    | g5/6 g/3 f#/1 e/2 | d/4 b4/2 g/3 a/1 b/2 | c5/3 b4/1 a/2 g#/3 f#/1 g#/2 | a/8 -/2 a/2`;
  const CA = "Am,Am/C G,G/B Am,Fmaj7 Esus4,E7,E7 | Am7/C,Dadd9/F# G,Em7 F,E7 Am,Am/G";
  const CB = "Cadd9,Em/B G/B,G Am,Fmaj7 Esus4,E7,E7 | C,Em/B G,G/B Fmaj7,E7 Am";
  const L = ["0/2 2/2 3/2 1/2 2/2 3/2", "0/2 1/2 3/2 2/2 1/2 2/2"];
  return song({
    name: "Greensleeves", where: "The title", by: "Traditional, about 1580", tempo: 92, bar: 12, beat: 6, mode: "A B C D E F G", start: 1, least: 1,
    full: [
      { intro: true, chords: "Am Am/G Fmaj7 E7sus4,E7", band: { harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2", "0/2 1/2 2/2 4/2 3/2 2/2"])], cello: [4, thread(50, 62)], glass: [4, play("-/6 5/6")], ocarina: [8, "-/12 | -/12 | -/12 | -/10 a4/2"] } },
      { chords: CA, band: { ocarina: [10, A], lute: [8, play(L, { 4: "0/2 2/2 3/2 5/2 3/2 2/2", 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], cello: [6, thread(50, 62)], glass: [4, play("-/10 5/2", { 4: "-/4 4/2 5/2 6/2 5/2", 8: "-/12" })], bass: [7, bass(["R/6 R/6", "R/6 V/4 w/2"])] } },
      { chords: CB, band: { fiddle: [10, B], flute: [6, under(3)], lute: [8, play(["0/2 2/2 3/2 1/2 u/2 3/2", "0/2 u/2 1/2 0/2 u/2 2/2"], { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], strings: [6, pad()], bass: [8, bass(["R/4 R/2 V/4 w/2", "R/6 V/4 w/2"])], drum: [4, beat("K---h-t---h-", { 4: "K---h-t-hth-", 8: "K---t-t-tttt" })] } },
      { chords: CA, band: { flute: [10, A], ocarina: [7, answer(74, 86)], harp: [7, play(["0/2 1/2 3/2 5/2 3/2 1/2", "0/2 2/2 4/2 6/2 4/2 2/2"])], lute: [6, play("-/2 u/2 u/2 -/2 u/2 u/2")], strings: [6, pad(52, 71)], cello: [6, thread(50, 62)], bass: [8, bass(["R/4 R/2 V/4 w/2"])], drum: [4, beat("K---h-t---h-", { 8: "K-t-t-tttttt" })] } },
      { chords: CB, band: { fiddle: [10, B], ocarina: [8, same(12)], horn: [5, thread(55, 67)], lute: [8, play(["0/2 2/2 3/2 1/2 u/2 3/2", "0/2 u/2 1/2 0/2 u/2 2/2"], { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], cittern: [5, play("-/2 5/1 6/1 5/2 -/2 5/1 4/1 5/2", { 8: "-/12" })], strings: [7, pad(55, 74, 4)], glass: [4, play("5/6 4/6")], bass: [9, bass(["R/4 O/2 V/4 w/2"])], drum: [5, beat(["k---h-t---h-", "y-----------"], { 4: "k---t-t-tkt-", 8: "k-----------" })] } },
    ],
    few: [
      { intro: true, chords: "Am Am/G Fmaj7 E7sus4,E7", band: { harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2", "0/2 1/2 2/2 4/2 3/2 2/2"])], ocarina: [8, "-/12 | -/12 | -/12 | -/10 a4/2"] } },
      { chords: CA, band: { ocarina: [10, A], lute: [8, play(L, { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], bass: [7, bass(["R/12", "R/8 w/4"])] } },
      { chords: CB, band: { fiddle: [10, B], flute: [7, under(3)], lute: [8, play(L, { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], bass: [8, bass(["R/6 V/4 w/2"])], drum: [3, beat("K-----t---h-")] } },
      { chords: CA, band: { flute: [10, A], harp: [8, play(["0/2 1/2 3/2 5/2 3/2 1/2", "0/2 2/2 4/2 6/2 4/2 2/2"])], cello: [7, thread(48, 62)] } },
      { chords: CB, band: { fiddle: [10, B], ocarina: [7, under(3)], lute: [8, play(L, { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], strings: [6, pad()], bass: [8, bass(["R/6 V/4 w/2"])], drum: [4, beat("K-----t---h-", { 8: "K-----------" })] } },
    ],
  });
};

/* ================ the princess ================ */

const HER_1 = "b4/6 c5/2 d/4 | g/8 d/4 | e/4 d/4 c/4 | b4/12";
const HER_2 = "b4/6 c5/2 d/4 | e/8 c/4 | b4/4 a/4 g/4 | a/12";
const HER_4 = "b4/6 c5/2 d/4 | g/6 f#/2 e/4 | d/4 b4/4 a/4 | g/12";

const roof = () => {
  const B = "g5/6 a/2 b/4 | a/8 f#/4 | g/4 f#/4 e/4 | d/12 | e/4 f#/4 g/4 | b/12 | c6/4 a5/4 g/4 | d/8 a4/4";
  const C1 = "Gadd9 Em7 Cmaj7 G/B | Gmaj7/B Am7 G/B,Em7,Em7 D7sus4,D7sus4,D7";
  const C2 = "Gmaj7 Em7 Am7 G/B | Gmaj7 Em7,Em7,A7/C# G/D,G/D,D7 Gadd9";
  const CB = "Em7 D/F# Cmaj7 G/B | Am7 Em7/B Cadd9,Am7,Em7/G D7sus4,D7sus4,D7";
  const L = ["0/2 2/2 3/2 4/2 3/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2", "0/2 2/2 4/2 3/2 4/2 2/2"];
  return song({
    name: "Becalyn's Window", where: "The roof, when you find her", by: "New", tempo: 88, bar: 12, mode: "G A B C D E F#", hall: 1.15, start: 1, calm: true,
    full: [
      { up: -2, intro: true, chords: "Cmaj7 G/B Am7 D7sus4", band: { harp: [8, play(L)], glass: [5, play("-/8 5/2 6/2", { 4: "4/4 5/4 6/4" })], strings: [4, pad()] } },
      { up: -2, chords: C1, band: { ocarina: [10, `${HER_1} | ${HER_2}`], harp: [8, play(L)], cello: [6, thread(48, 62)], pizz: [5, bass("R/4 -/4 V/4", { 8: "R/4 V/4 w/4" })], glass: [4, answer(83, 93, { most: 3 })] } },
      { up: -2, chords: C2, band: { flute: [10, `${HER_1} | ${HER_4}`], ocarina: [6, under(3)], harp: [7, play(L, { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], strings: [6, pad()], cello: [6, thread(48, 60)], bass: [7, bass(["R/8 V/4", "R/8 w/4"])] } },
      { up: -2, chords: CB, band: { fiddle: [10, B], ocarina: [7, answer(74, 86)], harp: [7, play(["0/2 2/2 4/2 6/2 4/2 2/2", "1/2 3/2 5/2 7/2 5/2 3/2"])], strings: [7, pad(55, 74, 4)], cello: [6, thread(48, 60)], bass: [8, bass(["R/8 w/4"])], glass: [4, play("5/12", { 4: "4/4 5/4 6/4", 8: "6/4 5/4 4/4" })] } },
      { up: -2, chords: C2, band: { flute: [10, `${HER_1} | ${HER_4}`], ocarina: [8, same(12)], fiddle: [6, under(5)], harp: [7, play(L, { 8: "0/2 2/2 4/2 5/2 6/2 7/2" })], strings: [7, pad(55, 74, 4)], horn: [5, thread(52, 64)], bass: [8, bass(["R/8 V/4", "R/8 w/4"])] } },
    ],
    few: [
      { up: -2, intro: true, chords: "Cmaj7 G/B Am7 D7sus4", band: { harp: [8, play(L)] } },
      { up: -2, chords: C1, band: { ocarina: [10, `${HER_1} | ${HER_2}`], harp: [8, play(L)], cello: [6, thread(48, 60)] } },
      { up: -2, chords: C2, band: { flute: [10, `${HER_1} | ${HER_4}`], ocarina: [7, under(3)], harp: [8, play(L, { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], bass: [7, bass(["R/12", "R/8 w/4"])] } },
      { up: -2, chords: CB, band: { fiddle: [10, B], strings: [7, pad()], bass: [8, bass(["R/8 w/4"])], glass: [4, play("-/4 5/4 6/4", { 4: "4/4 5/4 6/4", 8: "6/4 5/4 4/4" })] } },
      { up: -2, chords: C2, band: { flute: [10, `${HER_1} | ${HER_4}`], fiddle: [7, under(5)], harp: [8, play(L, { 8: "0/2 2/2 4/2 5/2 6/2 7/2" })], strings: [6, pad()], bass: [8, bass(["R/12", "R/8 w/4"])] } },
    ],
  });
};

// The same thing in the minor, slowly, before anything's happened.
const story = () => {
  const A = "f5/6 g/2 a/4 | d6/8 a5/4 | bb/4 a/4 g/4 | f/12 | f/6 g/2 a/4 | bb/8 g/4 | f/4 e/4 d/4 | e/12";
  const Z = "f5/6 g/2 a/4 | d6/8 a5/4 | bb/4 a/4 g/4 | f/12 | f/6 g/2 a/4 | d6/6 c/2 bb5/4 | a/4 f/4 e/4 | d/12";
  const B = "a5/6 g/2 f/4 | g/8 e/4 | f/6 e/2 d/4 | c#/12 | d/6 e/2 f/4 | g/8 bb/4 | a/8 g/4 | e/4 c#/4 e/4";
  const CA = "Dm Dm/C Bbmaj7 F/A | Dm7 Gm7 Bbmaj7 A7sus4,A7sus4,A7";
  const CZ = "Dm Dm/C Bbmaj7 F/A | Dm7 Gm7 Dm/A,Dm/A,A7 Dmadd9";
  const CB = "Fmaj7 C/E Dm7 A7/C# | Bbmaj7 Gm7 A7sus4 A7b9";
  const L = ["0/2 1/2 2/2 3/2 4/2 3/2", "0/2 2/2 3/2 5/2 3/2 2/2", "0/2 1/2 3/2 4/2 5/2 4/2"];
  return song({
    name: "Once, a Lamp", where: "Story scenes. The princess's tune in the minor", by: "New", tempo: 80, bar: 12, mode: "D E F G A Bb C", hall: 1.3, start: 1, calm: true,
    full: [
      { intro: true, chords: "Dmadd9 Bbmaj7", band: { harp: [8, play(L)], glass: [5, play("-/4 5/4 6/4", { 2: "7/4 6/4 5/4" })] } },
      { chords: CA, band: { ocarina: [10, A], harp: [8, play(L)], cello: [7, thread(46, 60)], glass: [4, play("-/8 5/4", { 4: "4/4 5/4 6/4", 8: "6/4 5/4 4/4" })] } },
      { chords: CZ, band: { flute: [10, Z], ocarina: [6, under(4)], harp: [7, play(L)], strings: [6, pad(53, 72)], cello: [6, thread(46, 58)], pizz: [5, bass("R/8 w/4")], glass: [4, answer(81, 91, { most: 3 })] } },
      { chords: CB, band: { fiddle: [10, B], pan: [7, answer(69, 82)], harp: [7, play(["0/2 2/2 4/2 5/2 4/2 2/2", "1/2 3/2 5/2 6/2 5/2 3/2"])], lute: [6, play("-/4 u/4 u/4")], strings: [7, pad(53, 74, 4)], bass: [7, bass(["R/8 V/4", "R/8 w/4"])] } },
      { chords: CZ, band: { flute: [10, Z], fiddle: [6, under(5)], choir: [5, pad(55, 74)], harp: [7, play(L)], horn: [5, thread(50, 62)], glass: [4, play("5/4 6/4 7/4", { 8: "-/12" })], bass: [8, bass(["R/8 V/4", "R/8 w/4"])] } },
    ],
    few: [
      { intro: true, chords: "Dmadd9 Bbmaj7", band: { harp: [8, play(L)] } },
      { chords: CA, band: { ocarina: [10, A], harp: [8, play(L)] } },
      { chords: CZ, band: { flute: [10, Z], harp: [8, play(L)], cello: [7, thread(46, 60)] } },
      { chords: CB, band: { fiddle: [10, B], pan: [7, answer(69, 82, { least: 8 })], strings: [7, pad(53, 72)], bass: [7, bass(["R/12", "R/8 w/4"])] } },
      { chords: CZ, band: { flute: [10, Z], fiddle: [7, under(5)], harp: [8, play(L)], choir: [5, pad(55, 72)], bass: [8, bass(["R/12", "R/8 w/4"])] } },
    ],
  });
};

/* ================ the road: five places, and the towns between ================ */

/* ---------- the kingdom: a town with its washing out, in D ---------- */

const HER_ROAD = "f#5/6 g/2 a/8 | d6/8 a5/8 | b/4 a/4 g/8 | f#/12 -/4 | f#/6 g/2 a/8 | d6/6 c#/2 b5/8 | a/8 g/4 e/4 | d/12 -/4";
const HER_ROAD_C = "Dadd9 Bm7,F#m7 Gmaj7,Em7 D/F#,A/E | Dadd9,D7/C G/B,Em7 D/A,A7sus4 Dadd9";
const TOWN = `f#5/3 e/1 d/2 a4/2 d5/2 e/2 f#/4 | g/3 f#/1 e/2 b4/2 e5/2 f#/2 g/4 | a/6 f#/2 d/8 | e/6 d/2 e/6 -/2
  | f#5/3 e/1 d/2 a4/2 d5/2 e/2 f#/4 | g/3 f#/1 e/2 b4/2 e5/2 f#/2 g/4 | a/4 b/2 a/4 g/2 f#/4 | e/3 f#/1 e/4 d/6 -/2`;
const TOWN_C = "D,Dadd9/F# Em7 F#m7,Bm7 Em7,A7 | D,Dadd9/F# Em7,Em7/D D/F#,Gadd9 A7,D";
const TOWN_PLUCK = ["0/2 u/2 2/2 u/1 u/1 1/2 u/2 2/2 u/2", "0/2 u/2 2/2 u/2 1/2 u/1 u/1 2/2 u/2"];

const kingdom = () => {
  const B = `b5/6 a/2 g/2 f#/2 d/4 | a/6 g/2 f#/2 e/2 c#/4 | g/6 f#/2 e/2 f#/2 g/4 | a/10 -/2 a/2 b/2
    | d6/6 c#/2 b5/2 a/2 g/4 | c#6/6 b5/2 a#/2 b/2 c#6/4 | d/6 b5/2 g#/4 b/4 | a/12 -/4`;
  const CB = "Gmaj7 F#m7 Em7 A7sus4,A7 | Gmaj7,G/B F#7/A# Bm7,E7/G# A7sus4,A7";
  const M = { "f#": "f", "c#": "c", b: "bb", "a#": "a", "g#": "g" };
  const DT = [bend(TOWN, M), "Dm,Dm/F Em7b5 Fmaj7,Bbmaj7 Em7b5,A7 | Dm,Dm/F Em7b5 Dm/F,Dm A7,Dm"];
  return song({
    name: "Bread and Banners", where: "The kingdom, where you set out", by: "New", tempo: 112, bar: 16, mode: "D E F# G A B C#", fight: "fight",
    full: [
      { intro: true, chords: "D Em7/D Gadd9 A7sus4", band: { lute: [8, play(TOWN_PLUCK)], marimba: [7, play(["4/2 -/2 5/2 6/2 -/2 5/2 4/2 -/2", "5/2 -/2 4/2 6/2 -/2 5/2 4/2 5/2"])], bass: [7, bass("R/6 R/2 V/6 w/2")], drum: [3, beat("--h---h---h---h-", { 3: ["K---t---K-K-t---"], 4: ["K---t---K-t-tttt"] })] } },
      { chords: TOWN_C, band: { ocarina: [10, TOWN], lute: [8, play(TOWN_PLUCK, { 4: "0/2 u/2 2/2 u/2 1/2 2/2 3/2 4/2", 8: "0/2 u/2 2/2 u/2 c/4 -/4" })], marimba: [6, play(["-/2 4/2 -/2 5/2 -/4 6/2 5/2", "-/2 5/2 -/2 4/2 -/2 6/2 -/2 5/2"])], pizz: [5, thread(50, 62)], bass: [8, bass(["R/6 R/2 V/6 w/2", "R/4 V/4 R/4 w/4"])], drum: [4, beat(["K---t---K-K-t---", "--h---h---h---h-"], { 8: ["K---t---K-t-ttt-"] })] } },
      { chords: TOWN_C, band: { whistle: [10, TOWN], fiddle: [7, under(3)], lute: [8, play(TOWN_PLUCK, { 8: "0/2 u/2 2/2 u/2 c/4 -/4" })], cittern: [6, play(["-/2 4/1 5/1 6/2 5/2 -/2 4/1 5/1 6/2 7/2", "-/2 5/1 6/1 7/2 6/2 -/2 5/1 4/1 5/2 4/2"])], squeeze: [5, play("-/4 c/2' -/6 c/2' -/2")], cello: [5, thread(48, 60)], bass: [8, bass(["R/4 V/2 R/2 O/4 V/2 w/2", "R/6 R/2 V/6 w/2"])], drum: [4, beat(["k---t---k-k-t---", "--h-h-h---h-h-hh", "------w-------w-"], { 8: ["k---t---k-t-tkt-"] })] } },
      { chords: CB, band: { fiddle: [10, B], ocarina: [8, answer(74, 86, { least: 4 })], horn: [6, pad(52, 67)], lute: [7, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"])], strings: [6, pad(57, 76)], marimba: [5, play("-/2 u/2 -/2 u/2 -/2 u/2 -/2 u/2")], bass: [8, bass(["R/4 O/4 V/4 w/4", "R/4 R/2 T/2 V/4 w/4"])], drum: [4, beat(["k---c---k-k-c---", "--h---h---h---h-"], { 4: ["k---c---k-c-tttt"], 8: ["k---c-k-r-rrrrrr", "--h---h---------"] })] } },
      { chords: TOWN_C, band: { whistle: [10, TOWN], trumpet: [6, under(4, { least: 2 })], ocarina: [6, answer(81, 91, { least: 5, most: 3 })], lute: [8, play(TOWN_PLUCK)], cittern: [6, play(["-/2 4/1 5/1 6/2 5/2 -/2 4/1 5/1 6/2 7/2", "-/2 5/1 6/1 7/2 6/2 -/2 5/1 4/1 5/2 4/2"])], strings: [6, pad(55, 74)], squeeze: [5, play("-/4 c/2' -/6 c/2' -/2")], bass: [9, bass(["R/4 V/2 R/2 O/4 V/2 w/2"])], drum: [5, beat(["k---c---k-k-c---", "h-hhh-hhh-hhh-hh", "------w-------w-"], { 1: ["z---c---k-k-c---", "--hhh-hhh-hhh-hh"], 8: ["k---c---c-------"] })] } },
      { chords: HER_ROAD_C, band: { flute: [10, HER_ROAD], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2 4/2 2/2", "0/2 2/2 3/2 5/2 6/2 5/2 3/2 2/2"])], fiddle: [7, answer(69, 81)], strings: [6, pad(55, 74, 4)], cello: [6, thread(48, 60)], bass: [7, bass(["R/12 w/4"])], glass: [4, play("-/12 5/2 6/2", { 4: "4/4 5/4 6/4 7/4", 8: "-/16" })], drum: [2, beat("K-------h-------", { 8: "K---t---K-t-tttt" })] } },
    ],
    dark: {
      intro: "Dm Gm Bbmaj7 A7sus4", mode: "D E F G A Bb C",
      parts: [DT, DT, [bend(B, M), "Gm7 Fmaj7 C7 A7sus4,A7 | Gm Fmaj7 Gm A7sus4,A7"], DT, [bend(HER_ROAD, M), "Dm Bbmaj7,Fmaj7 Gm Dm | Dm Bbmaj7 Dm/A,A7 Dm"]],
      step: ["R/2' -/6 R/2' -/6", "R/2' -/6 V/4 w/4"], creep: ["R/2' -/4 R/2' R/2' -/2 w/4"], heart: "K--K------------",
      colour: ["lute", 5, play(["-/4 u/2 -/10", "-/4 u/2 -/6 2/2 -/2"])],
    },
    few: [
      { intro: true, chords: "D Em7/D Gadd9 A7sus4", band: { lute: [8, play(TOWN_PLUCK)], bass: [7, bass("R/16", { 3: "R/6 R/2 V/6 w/2", 4: "R/6 R/2 V/4 w/4" })] } },
      { chords: TOWN_C, band: { ocarina: [10, TOWN], lute: [8, play(TOWN_PLUCK, { 8: "0/2 u/2 2/2 u/2 c/4 -/4" })], bass: [8, bass(["R/8 V/6 w/2", "R/4 V/4 R/4 w/4"])] } },
      { chords: TOWN_C, band: { whistle: [10, TOWN], fiddle: [7, under(3)], lute: [8, play(TOWN_PLUCK, { 8: "0/2 u/2 2/2 u/2 c/4 -/4" })], bass: [8, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat("K---t---K---t---", { 8: "K---t---K-t-t---" })] } },
      { chords: CB, band: { fiddle: [10, B], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"])], cello: [7, thread(50, 62)], bass: [8, bass(["R/8 V/4 w/4"])] } },
      { chords: TOWN_C, band: { whistle: [10, TOWN], fiddle: [7, under(3)], marimba: [6, play(["-/2 4/2 -/2 5/2 -/4 6/2 5/2", "-/2 5/2 -/2 4/2 -/2 6/2 -/4"])], lute: [8, play(TOWN_PLUCK)], bass: [9, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat(["K---t---K---t---", "--h---h---h---h-"], { 8: ["K---t---K-------"] })] } },
      { chords: HER_ROAD_C, band: { flute: [10, HER_ROAD], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2 4/2 2/2", "0/2 2/2 3/2 5/2 6/2 5/2 3/2 2/2"])], strings: [6, pad(55, 72)], bass: [7, bass(["R/12 w/4"])] } },
    ],
  });
};

/* ---------- the towns: nobody's worried, and they've got a shrug for you, in G ---------- */

const town = () => {
  const A = `b4/2 d5/2 g/4 d/2 e/2 d/4 | c/2 e/2 a/4 g/2 e/2 c/4 | b4/2 d5/2 g/4 f#/2 g/2 a/4 | a/2' f#/2' d/4 -/8
    | b4/2 d5/2 g/4 d/2 e/2 d/4 | c/2 e/2 a/4 b/2 a/2 g/4 | b/4 g/4 f#/2 e/2 f#/4 | g/8 -/8`;
  const B = `e5/6 g/2 b/4 g/4 | f#/6 d/2 a/8 | e/6 f#/2 g/4 e/4 | d/12 -/4
    | e/6 g/2 b/4 g/4 | d6/4 b5/4 g#/4 e/4 | a/6 g/2 e/4 c/4 | d/6 e/2 f#/4 a/4`;
  const SHRUG = "-/16 | -/16 | -/16 | -/8 c6/2' a5/2' -/4 | -/16 | -/16 | -/16 | -/8 b5/2' g/2' -/4";
  const CA = "G Am7 G/B,D/A D7sus4,D7 | Em7 Am7,C G/D,D7 G";
  const CB = "Cmaj7 Bm7 Am7 Gadd9 | Cmaj7 Bm7,E7 Am7 D7sus4,D7";
  const STROLL = ["0/2' -/2 u/2' -/2 1/2' -/2 u/2' -/2", "0/2' -/2 u/2' -/2 1/2' -/2 u/2' u/2'"];
  const M = { b: "bb", e: "eb", "f#": "f", "g#": "g" };
  const DA = [bend(A, M), "Gm Cm7 Gm/Bb,F Dm | Ebmaj7 Cm7,Gm Gm/Bb,Dm Gm"];
  return song({
    name: "Almost Everybody", where: "The towns along the road", by: "New", tempo: 108, bar: 16, mode: "G A B C D E F#",
    full: [
      { intro: true, chords: "G D7", band: { lute: [8, play(STROLL)], marimba: [7, "-/8 b5/2' g/2' -/4 | -/8 c6/2' a5/2' -/4"], drum: [3, beat("K---h---K---h---")] } },
      { chords: CA, band: { ocarina: [10, A], marimba: [8, SHRUG], lute: [8, play(STROLL)], pizz: [6, thread(50, 62)], bass: [8, bass(["R/8 V/6 w/2"])], drum: [3, beat("K---t---K---t---")] } },
      { chords: CA, band: { fiddle: [10, A], flute: [7, under(3, { least: 2 })], marimba: [8, SHRUG], lute: [8, play(STROLL)], cittern: [6, play(["-/2 4/1 5/1 6/2 5/2 -/2 4/1 5/1 6/2 7/2", "-/2 5/1 6/1 7/2 6/2 -/2 5/1 4/1 5/2 4/2"])], cello: [6, thread(48, 60)], bass: [8, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat(["K---t---K---t---", "--h---h---h---h-"], { 8: ["K---t---K-t-t---"] })] } },
      { chords: CB, band: { flute: [10, B], ocarina: [7, answer(74, 86, { least: 6 })], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"])], strings: [6, pad(55, 74)], cello: [6, thread(50, 62)], bass: [7, bass(["R/12 w/4"])], glass: [4, play("-/12 5/2 6/2", { 8: "-/16" })] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(3)], marimba: [8, SHRUG], lute: [8, play(STROLL)], squeeze: [5, play("-/4 c/2' -/6 c/2' -/2")], horn: [6, thread(50, 64)], strings: [5, pad(55, 74)], bass: [9, bass(["R/4 V/2 R/2 O/4 V/2 w/2"])], drum: [4, beat(["k---t---k-k-t---", "--h---h---h---h-"], { 8: ["k---t---c-------"] })] } },
    ],
    dark: {
      intro: "Gm Dm", mode: "G A Bb C D Eb F",
      parts: [DA, DA, [bend(B, M), "Ebmaj7 Dm Cm7 Gm | Ebmaj7 Gm Am7b5 Dm"], DA],
      step: ["R/2' -/6 V/2' -/6"], creep: ["R/2' -/2 R/2' -/2 V/2' -/2 w/2' -/2"], heart: "K--K------------",
      colour: ["marimba", 5, play(["-/8 5/2' 4/2' -/4", "-/16"])],
    },
    few: [
      { intro: true, chords: "G D7", band: { lute: [8, play(STROLL)], marimba: [7, "-/8 b5/2' g/2' -/4 | -/8 c6/2' a5/2' -/4"] } },
      { chords: CA, band: { ocarina: [10, A], marimba: [8, SHRUG], lute: [8, play(STROLL)], bass: [7, bass(["R/8 V/8", "R/8 V/6 w/2"])] } },
      { chords: CA, band: { fiddle: [10, A], flute: [7, under(3, { least: 2 })], marimba: [8, SHRUG], lute: [8, play(STROLL)], bass: [8, bass(["R/8 V/6 w/2"])] } },
      { chords: CB, band: { flute: [10, B], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"])], cello: [7, thread(50, 62)] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(3)], marimba: [8, SHRUG], lute: [8, play(STROLL)], bass: [8, bass(["R/6 R/2 V/6 w/2"])], drum: [3, beat("K---t---K---t---", { 8: "K---t-----------" })] } },
    ],
  });
};

/* ---------- the seaside: six-eight, rocking, in G with a flat seventh ---------- */

const seaside = () => {
  const A = `d5/6 b4/2 c5/2 d/2 | c/4 a4/2 f/4 a/2 | e5/6 c/2 d/2 e/2 | d/6 a4/4 -/2
    | d5/6 b4/2 c5/2 d/2 | c/4 d/2 e/4 f/2 | g/4 e/2 d/2 c/2 a4/2 | b/4 a/2 g/4 -/2`;
  const B = "e5/4 g/2 b/6 | a/4 f#/2 d/6 | e/4 f#/2 g/4 e/2 | d/10 -/2 | c/4 d/2 e/4 g/2 | b/4 a/2 g/4 d/2 | e/4 g/2 a/4 g/2 | a/10 -/2";
  const C = "c5/6 a4/4 c5/2 | e/8 d/2 c/2 | d/6 b4/4 a/2 | g/10 -/2 | c5/6 a4/4 c5/2 | e/6 g/6 | bb/6 g/6 | a/10 -/2";
  const CA = "Gadd9 Fmaj7 Cadd9/E D7sus4,D7 | Gadd9 Fmaj7 Cmaj7,D7 Gadd9";
  const CB = "Em7 Bm7 Cmaj7 G/B | Am7 G/B Cmaj7,A7/C# D7sus4,D7";
  const CC = "Fmaj7 C/E Gadd9/D G/B | Fmaj7 Cadd9/E Ebmaj7 D7sus4,D7";
  const W1 = ["0/2 1/2 2/2 3/2 2/2 1/2", "0/2 2/2 3/2 1/2 2/2 3/2"]; // three plucked parts, like water
  const W2 = ["-/1 5/2 4/2 5/2 6/2 5/2 4/1", "-/1 4/2 5/2 6/2 5/2 7/2 6/1"];
  const FEW_W1 = ["0/2 1/2 2/2 3/2 2/2 1/2", "0/2 2/2 3/2 1/2 2/2 3/2"];
  const M = { b: "bb", e: "eb", "f#": "f" };
  const DA = [bend(A, M), "Gm F Cm Dm | Gm F Cm7 Gm"];
  return song({
    name: "Salt on the Lute", where: "The seaside", by: "New", tempo: 124, bar: 12, beat: 6, mode: "G A B C D E F", fight: "fight", calm: true,
    full: [
      { intro: true, chords: "Gadd9 Fmaj7 Gadd9 Fmaj7,D7", band: { lute: [8, play(W1)], cittern: [6, play(W2)], drum: [2, beat("o-----o-----", { 3: "K---h-t---h-", 4: "K---h-t-t-tt" })], bass: [7, bass("R/12", { 4: "R/6 w/6" })] } },
      { chords: CA, band: { whistle: [10, A], lute: [8, play(W1)], cittern: [6, play(W2)], squeeze: [5, pad(55, 72)], marimba: [5, answer(67, 79, { least: 6, most: 3 })], bass: [8, bass(["R/6 V/4 w/2"])], drum: [4, beat(["K---h-t---h-"], { 4: "K---h-t-h-tt", 8: "K---h-t-t-tt" })] } },
      { chords: CA, band: { fiddle: [10, A], ocarina: [7, under(3, { least: 2 })], lute: [7, play(W1)], cittern: [6, play(W2)], squeeze: [5, pad(55, 72)], cello: [5, thread(48, 60)], bass: [8, bass(["R/4 R/2 V/4 w/2"])], drum: [4, beat(["K---h-t---h-", "--h-----h---", "----w-----w-"], { 8: ["K-t-t-tttttt"] })] } },
      { chords: CB, mode: "G A B C D E F#", band: { flute: [10, B], fiddle: [7, answer(67, 79)], horn: [6, pad(52, 67)], strings: [6, pad(57, 76)], lute: [7, play(W1)], cittern: [6, play(["-/1 5/2 4/2 5/2 6/2 5/2 4/1", "-/2 u/2 u/2 -/2 u/2 u/2"])], bass: [9, bass(["R/4 O/2 V/4 w/2", "R/4 V/2 R/4 w/2"])], drum: [5, beat(["k---h-c---h-", "--h-----h---"], { 4: "k---c-k-c-cc", 8: "k-c-c-rrrrrr" })] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(3)], trumpet: [5, answer(67, 79, { least: 5, most: 3 })], lute: [7, play(W1)], cittern: [6, play(W2)], strings: [6, pad(55, 74)], squeeze: [5, play("-/2 c/2' c/2' -/2 c/2' c/2'")], bass: [9, bass(["R/4 O/2 V/4 w/2"])], drum: [5, beat(["k---h-c---h-", "h-h-h-h-h-h-"], { 1: ["z---h-c---h-", "--h-h-h-h-h-"], 8: "k---c-------" })] } },
      { chords: CC, band: { pan: [10, C], marimba: [7, play(["4/2 5/2 6/2 5/2 4/2 5/2", "5/2 6/2 7/2 6/2 5/2 4/2"])], harp: [6, play(W1)], strings: [6, pad(55, 74)], ocarina: [6, answer(74, 86)], bass: [7, bass(["R/10 w/2"])], drum: [2, beat("o-----y-----", { 8: "K---t-t-tttt" })] } },
    ],
    dark: {
      intro: "Gm F Gm F,D7", mode: "G A Bb C D Eb F",
      parts: [DA, DA, [bend(B, M), "Ebmaj7 Dm Cm7 Gm | Am7b5 Gm Cm7 D7sus4,D7"], DA, [C.replace("e/8 d/2 c/2", "eb/8 d/2 c/2").replace("e/6 g/6", "eb/6 g/6").replace("b4/4 a/2", "bb4/4 a/2"), "F Cm/Eb Gm/D Gm/Bb | F Cm/Eb Ebmaj7 D7sus4,D7"]],
      step: ["R/2' -/10", "R/2' -/4 V/2' -/4"], creep: ["R/2' R/2' -/2 V/2' -/2 w/2'"], heart: "K-K---------",
      colour: ["lute", 5, play(["-/2 1/2 2/2 3/2 2/2 -/2", "-/12"])],
    },
    few: [
      { intro: true, chords: "Gadd9 Fmaj7 Gadd9 Fmaj7,D7", band: { lute: [8, play(FEW_W1)], drum: [2, beat("o-----------")] } },
      { chords: CA, band: { whistle: [10, A], lute: [8, play(FEW_W1)], bass: [8, bass(["R/12", "R/6 V/4 w/2"])] } },
      { chords: CA, band: { fiddle: [10, A], ocarina: [7, under(3, { least: 2 })], lute: [8, play(FEW_W1)], bass: [8, bass(["R/6 V/4 w/2"])], drum: [3, beat("K-----t---h-")] } },
      { chords: CB, mode: "G A B C D E F#", band: { flute: [10, B], harp: [8, play(FEW_W1)], cello: [7, thread(50, 62)], bass: [8, bass(["R/12", "R/8 w/4"])] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(3)], lute: [8, play(FEW_W1)], squeeze: [5, pad(55, 70)], bass: [8, bass(["R/6 V/4 w/2"])], drum: [3, beat("K-----t---h-", { 8: "K-----------" })] } },
      { chords: CC, band: { pan: [10, C], harp: [8, play(FEW_W1)], strings: [6, pad(55, 72)], bass: [7, bass(["R/12", "R/10 w/2"])] } },
    ],
  });
};

/* ---------- the desert: slow, in D, with the raised third ---------- */

const desert = () => {
  const A = `d5/3 eb/3 f#/4 eb/2 d/4 | -/2 a4/2 d5/2 eb/2 d/8 | c/3 d/3 eb/4 d/2 c/4 | -/2 a4/2 c5/2 bb4/2 a/8
    | d5/3 eb/3 f#/4 g/2 a/4 | bb/3 a/3 g/4 f#/2 g/4 | eb/3 g/3 f#/2 eb/2 d/2 c/4 | d/10 -/6`;
  const B = `g5/6 a/2 bb/4 g/4 | a/6 g/2 f/8 | g/6 f/2 eb/4 d/4 | f#/10 -/2 d/4
    | g/6 a/2 bb/4 d6/4 | c/6 bb5/2 a/8 | bb/4 a/4 g/4 f/4 | a/8 f#/4 -/4`;
  const ASK = `d5/2 d/2 eb/2 d/2 c/2 d/2 a4/4 | -/16 | d5/2 d/2 eb/2 d/2 f#/2 g/2 a/4 | -/16
    | a5/2 g/2 f#/2 g/2 a/2 f#/2 d/4 | -/16 | eb/2 d/2 c/2 d/2 eb/2 d/2 c/2 bb4/2 | d5/12 -/4`;
  const TELL = `-/16 | g5/6 f/2 eb/4 g/4 | -/16 | bb5/6 g/2 g/4 eb/4 | -/16 | bb5/6 a/2 g/4 d/4 | -/8 g/4 eb/4 | f#/4 g/4 a/8`;
  const CA = "D D Cm,Eb D7 | D Gm Cm7,Eb Dadd9";
  const CB = "Gm7 F Ebmaj7 D7 | Gm7,Bb F7 Bbmaj7,Ebmaj7 D7sus4,D7";
  const CC = "D Eb D Eb,Cm | D Gm Eb,Cm7 D";
  const STRUM = ["c/3 -/1 u/1 u/1 -/2 c/2 -/2 u/2 u/2", "c/3 -/1 u/1 u/1 -/2 c/2 u/1 u/1 -/2 u/2"];
  const PICK = ["-/2 4/2 5/1 6/1 5/2 -/2 5/2 4/2 3/2", "-/2 5/2 6/1 7/1 6/2 -/2 4/2 5/1 4/1 3/2"];
  const SAND = ["d--ee-e-d---e-e-", "x-xx--x-x-xx--x-"];
  const M = { "f#": "f" };
  const DA = [bend(A, M), "Dm Dm Cm,Eb Dm | Dm Gm Cm7,Eb Dm"];
  return song({
    name: "The Long Dune", where: "The desert", by: "New", tempo: 100, bar: 16, mode: "D Eb F# G A Bb C", fight: "fight",
    full: [
      { intro: true, chords: "D D Eb D", band: { oud: [9, play(["0/3 1/3 2/2 3/4 2/2 1/2", "0/3 1/3 2/2 4/4 3/2 2/2"])], gurdy: [3, "d3/16 | d/16 | d/16 | d/16"], drum: [4, beat("d-----e-d---e---", { 3: SAND, 4: ["d--ee-e-d-d-eeee", "x-xx--x-x-xxxxxx"] })] } },
      { chords: CA, band: { ocarina: [10, A], cittern: [7, play(STRUM)], oud: [7, play(PICK)], cello: [6, thread(50, 62)], bass: [8, bass(["R/6 R/2 V/6 w/2", "R/3 R/3 V/4 R/4 w/2"])], drum: [4, beat(SAND, { 8: ["d--ee-e-d-ddeeee", "x-xx--x-x-xx--x-"] })] } },
      { chords: CA, band: { fiddle: [10, A], pan: [7, answer(74, 86, { least: 6 })], cittern: [7, play(STRUM)], oud: [7, play(PICK)], strings: [6, pad(55, 72)], cello: [6, thread(48, 60)], bass: [8, bass(["R/3 R/3 V/4 R/4 w/2"])], drum: [5, beat([...SAND, "j-------j-------"], { 8: ["d--ee-e-d-ddeeee", "x-xxxxxxx-xxxxxx"] })] } },
      { chords: CB, mode: "G A Bb C D Eb F", band: { flute: [10, B], horn: [6, under(8, { least: 4 })], oud: [8, answer(62, 74, { least: 4 })], cittern: [7, play(["c/2 u/1 u/1 c/2 u/2 c/2 u/1 u/1 c/2 u/2"])], strings: [7, pad(55, 74, 4)], bass: [9, bass(["R/4 O/2 R/2 V/4 w/4", "R/6 R/2 T/4 w/4"])], drum: [5, beat(["d---e-d-d-d-e---", "x-xxx-xxx-xxx-xx"], { 4: ["d-d-e-d-e-eeqqQQ"], 8: ["d-d-e-e-q-q-QQQQ", "xxxxxxxxxxxxxxxx"] })] } },
      { chords: CC, band: { oud2: [13, ASK], trumpet: [9, TELL], cittern: [7, play(STRUM)], squeeze: [5, pad(55, 70)], bass: [8, bass(["R/3 R/3 V/4 R/4 w/2"])], cello: [5, thread(48, 60)], drum: [5, beat([...SAND, "c-----c---c-----"], { 8: ["d-d-e-e-d-d-eeee", "xxxxxxxxxxxxxxxx"] })] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(4, { least: 2 })], trumpet: [6, answer(67, 79, { least: 6, most: 3 })], cittern: [7, play(STRUM)], oud: [7, play(PICK)], strings: [7, pad(55, 74)], bass: [9, bass(["R/3 R/3 V/4 R/4 w/2"])], drum: [5, beat(["d--ee-e-d-d-e-e-", "x-xxx-x-x-xxx-x-", "c-----c---c-----"], { 1: ["z--ee-e-d-d-e-e-", "x-xxx-x-x-xxx-x-"], 8: ["d--ee-e-d-------", "x-xx--x---------"] })] } },
    ],
    dark: {
      intro: "Dm Dm Eb Dm", mode: "D Eb F G A Bb C",
      parts: [DA, DA, [bend(B, M), "Gm7 F Ebmaj7 Dm | Gm7,Bb F7 Bbmaj7,Ebmaj7 Dm", "G A Bb C D Eb F"], [bend(ASK, M), "Dm Eb Dm Eb,Cm | Dm Gm Eb,Cm7 Dm"], DA],
      step: ["R/2' -/4 R/2' -/8", "R/2' -/6 V/4 -/4"], creep: ["R/2' -/1 R/2' -/3 R/2' -/2 w/2' -/2"], heart: "K--K------------",
      colour: ["oud", 6, play(["-/6 5/2 4/2 3/6", "-/16"])],
    },
    few: [
      { intro: true, chords: "D D Eb D", band: { oud: [9, play(["0/3 1/3 2/2 3/4 2/2 1/2", "0/3 1/3 2/2 4/4 3/2 2/2"])], drum: [4, beat("d-----e-d---e---")] } },
      { chords: CA, band: { ocarina: [10, A], oud: [8, play(PICK)], bass: [8, bass(["R/6 R/2 V/8", "R/6 R/2 V/6 w/2"])], drum: [4, beat("d-----e-d---e---")] } },
      { chords: CA, band: { fiddle: [10, A], pan: [7, answer(74, 86, { least: 6 })], cittern: [7, play(STRUM, {}, { n: 3 })], bass: [8, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat("d--e--e-d---e-e-")] } },
      { chords: CB, mode: "G A Bb C D Eb F", band: { flute: [10, B], strings: [7, pad(55, 72)], bass: [8, bass(["R/8 V/4 w/4"])], oud: [7, play("-/4 3/2 4/2 5/4 4/2 3/2")] } },
      { chords: CC, band: { oud2: [13, ASK], trumpet: [9, TELL], bass: [8, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat("d--e--e-d---e-e-", { 8: "d-d-e-e-d-d-eeee" })] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(4, { least: 2 })], oud: [8, play(PICK)], bass: [9, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat(["d--e--e-d---e-e-", "--x---x---x---x-"], { 8: "d--e--e-d-------" })] } },
    ],
  });
};

/* ---------- the forest: three-four, in E, half awake ---------- */

const forest = () => {
  const A = `b4/2 e5/2 f#/2 g/4 f#/2 | e/2 c#/2 e/2 a4/4 -/2 | g/2 b/2 c5/2 e/4 d/2 | d/2 b4/2 f#/6 -/2
    | b/2 e5/2 f#/2 g/4 a/2 | b/4 a/2 g/4 d/2 | e/4 c/4 b4/4 | e5/10 -/2`;
  const B = "g5/6 e/2 g/4 | f#/6 d/2 a/4 | f#/6 b4/2 d5/4 | e/10 -/2 | c/2 e/2 a/4 g/4 | f#/4 d#/4 f#/4 | g/4 b/4 c#6/4 | b5/10 -/2";
  const C = "b5/12 | b/8 a/4 | g/12 | e/12 | g/8 e/4 | d/12 | c/8 e/4 | d#/12";
  const CA = "Em9 A7/C# Cmaj7 Bm7 | Em9 G/B F#m7b5,F#m7b5,B7 Em9";
  const CB = "Cmaj7 D/F# Bm7 Em7 | Am7 B7/D# Cmaj7,Cmaj7,A7/C# B7sus4,B7sus4,B7";
  const CC = "Em Em/D# Em7/D A7/C# | Cmaj7 G/B Am7 B7";
  const DRIP = ["-/2 4/2' -/2 5/2' 6/2' -/2", "4/2' -/2 5/2' -/2 7/2' 6/2'", "-/2 6/2' 5/2' -/2 4/2' -/2", "5/2' -/2 -/2 6/2' 4/2' 5/2'"];
  const TREAD = ["0/2' -/2 u/2' -/2 u/2' -/2", "0/2' -/2 u/2' 1/2' -/2 u/2'"];
  const M = { "c#": "c" };
  const DA = [bend(A, M), "Em Fmaj7 Cmaj7 Bm7 | Em G/B Am7,Am7,B7 Em"];
  return song({
    name: "Moss and Owls", where: "The forest", by: "New", tempo: 108, bar: 12, mode: "E F# G A B C# D", hall: 1.25, fight: "fight", calm: true,
    full: [
      { intro: true, chords: "Em9 A7/C# Em9 A7/C#", band: { marimba: [8, play(DRIP)], pizz: [6, bass("R/4 -/2 V/2 -/4", {}, { lo: 40, hi: 52 })], drum: [2, beat("--------w---", { 3: "K---w---h-w-", 4: "K---w-h-w-ww" })] } },
      { chords: CA, band: { ocarina: [10, A], marimba: [7, play(DRIP)], pizz: [7, bass(["R/4 -/2 V/2 -/2 w/2", "R/2 -/2 V/4 w/4"], {}, { lo: 40, hi: 52 })], lute: [6, play(TREAD)], strings: [4, pad(55, 72)], drum: [3, beat(["K-------h---", "----w-----w-"], { 8: ["K---w-w-wwww"] })] } },
      { chords: CA, band: { pan: [10, A], fiddle: [6, thread(62, 74)], marimba: [6, play(DRIP)], harp: [6, play(["0/2 2/2 4/2 5/2 4/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2"])], lute: [6, play(TREAD)], glass: [5, answer(83, 95, { most: 4 })], bass: [7, bass(["R/8 w/4", "R/4 V/4 w/4"])], drum: [3, beat(["K---h---h---", "------w---w-"], { 8: ["K---w-w-wwww", "h-h-h-h-h-h-"] })] } },
      { chords: CB, mode: "E F# G A B C D", band: { flute: [10, B], ocarina: [7, under(3, { least: 2 })], fiddle: [7, answer(64, 76)], harp: [6, play(["0/2 2/2 4/2 6/2 4/2 2/2"])], strings: [7, pad(55, 74, 4)], cello: [6, thread(48, 60)], bass: [8, bass(["R/6 V/2 w/4", "R/4 O/4 w/4"])], marimba: [5, play("-/2 u/2' -/2 u/2' -/2 u/2'")], drum: [4, beat(["k-------t---", "--h-h-h-h-h-"], { 4: ["k---t-t-t-tt"], 8: ["k-t-t-tttttt"] })] } },
      { chords: CA, band: { ocarina: [10, A], whistle: [6, under(3, { least: 2 })], marimba: [7, play(DRIP)], lute: [7, play(TREAD)], cittern: [5, play("-/1 5/2 4/2 5/2 6/2 5/2 4/1")], strings: [6, pad(55, 74)], horn: [5, thread(52, 64)], bass: [8, bass(["R/4 V/4 w/4"])], drum: [4, beat(["k---h---t---", "--h---h---h-", "------w---w-"], { 8: ["k-----------"] })] } },
      { chords: CC, mode: "E F# G A B C D", band: { ghosts: [9, C], marimba: [8, play(["7/2' 6/2' 5/2' 4/2' 5/2' 6/2'"])], pizz: [6, play(["-/1 5/2' 4/2' 3/2' 4/2' 5/2' 4/1'"])], harp: [5, play("0/4 2/4 3/4")], cello: [6, thread(48, 60)], bass: [7, bass("R/12")], drum: [2, beat("--------w---", { 8: "K-w-w-wwwwww" })] } },
    ],
    dark: {
      intro: "Em Fmaj7 Em Fmaj7", mode: "E F# G A B C D",
      parts: [DA, DA, [bend(B, M), "Cmaj7 Bm Bm7 Em | Am7 B7/D# Cmaj7 B7sus4,B7sus4,B7"], DA, [C, "Em Em/D# Em7/D Am/C | Cmaj7 G/B Am7 B7"]],
      step: ["R/2' -/6 R/2' -/2", "R/2' -/10"], creep: ["R/2' R/2' -/4 w/2' -/2"], heart: "KK----------",
      colour: ["marimba", 5, play(["-/2 5/2' -/2 6/2' -/4", "-/12"])],
    },
    few: [
      { intro: true, chords: "Em9 A7/C# Em9 A7/C#", band: { marimba: [8, play(DRIP)], drum: [2, beat("--------w---")] } },
      { chords: CA, band: { ocarina: [10, A], marimba: [8, play(DRIP)], pizz: [7, bass(["R/4 -/2 V/2 -/4", "R/2 -/2 V/4 w/4"], {}, { lo: 40, hi: 52 })] } },
      { chords: CA, band: { pan: [10, A], glass: [5, answer(83, 95, { most: 4 })], harp: [8, play(["0/2 2/2 4/2 5/2 4/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2"])], bass: [7, bass(["R/12", "R/8 w/4"])] } },
      { chords: CB, mode: "E F# G A B C D", band: { flute: [10, B], fiddle: [7, answer(64, 76)], strings: [7, pad(55, 72)], bass: [8, bass(["R/8 w/4"])] } },
      { chords: CA, band: { ocarina: [10, A], fiddle: [6, thread(62, 74)], marimba: [8, play(DRIP)], bass: [8, bass(["R/8 w/4"])], drum: [3, beat("K-------h-w-", { 8: "K-----------" })] } },
      { chords: CC, mode: "E F# G A B C D", band: { ghosts: [9, C], marimba: [8, play(["7/2' 6/2' 5/2' 4/2' 5/2' 6/2'"])], bass: [7, bass("R/12")] } },
    ],
  });
};

/* ---------- the big field: the one for walking to, in D ---------- */

const FIELD_A = `d5/6 e/2 a/6 f#/2 | g/6 e/2 d/8 | d/6 e/2 b/6 g/2 | f#/6 d/2 e/6 -/2
  | d/6 e/2 a/6 b/2 | c6/6 b5/2 g/4 e/4 | g/4 f#/2 e/4 d/2 e/4 | d/12 -/4`;
const FIELD_CA = "Dadd9 Cadd9 G/B D/A,A7 | D,D/F# Cadd9 Em7,A7sus4 Dadd9";

const field = () => {
  const B = `f5/6 d/2 f/4 a/4 | g/6 e/2 g/4 c6/4 | c/6 b5/2 a/4 g/4 | f#/10 -/2 a/2 b/2
    | d6/6 b5/2 b/4 a/4 | bb/6 g/2 e/4 g/4 | f#/4 a/2 f#/4 e/2 d/4 | e/8 e/2 f#/2 g/4`;
  const C = `d5/6 c#/2 d/4 f#/4 | e/6 c#/2 a4/8 | b/6 c#5/2 d/4 b4/4 | a/12 -/4
    | g5/6 f#/2 e/4 b4/4 | f#5/6 e/2 d/4 a4/4 | b/4 d5/4 c#/4 e/4 | d/12 -/4`;
  const CB = "Bbmaj7 C6 Am7 D7 | Gmaj7 Gm6 D/A,D/F# A7sus4,A7";
  const CC = "Bm7 F#m7/A Gmaj7 D/F# | Em7 D/F# Gmaj7,A7 Dadd9,D7/C";
  const GALLOP = ["c/2 u/1 u/1 u/2 u/2 c/2 u/1 u/1 u/2 u/2", "c/2 u/1 u/1 u/2 l/2 c/2 u/2 u/1 u/1 u/2"];
  const RUN = ["0/2 2/2 4/2 5/2 4/2 2/2 3/2 5/2", "0/2 1/2 3/2 4/2 6/2 4/2 3/2 1/2"];
  const KIT = ["k---n---k-k-n---", "--hhh-hhh-hhh-hh"];
  const FEW_KIT = "k---n---k-k-n---";
  // The same tune with a monster about. In the minor, and quieter, with one
  // bar in eight that isn't quite right. The gallop's down to footsteps.
  const DA = `d5/6 e/2 a/6 f/2 | g/6 eb/2 d/8 | d/6 e/2 bb/6 g/2 | f/6 d/2 e/6 -/2
    | d/6 e/2 a/6 bb/2 | c6/6 bb5/2 g/4 e/4 | g/4 f/2 e/4 d/2 c#/4 | d/12 -/4`;
  const DB = `f5/6 d/2 f/4 a/4 | g/6 e/2 g/4 c6/4 | c/6 bb5/2 a/4 g/4 | f/10 -/2 a/2 bb/2
    | d6/6 bb5/2 bb/4 a/4 | bb/6 g/2 eb/4 g/4 | f/4 a/2 f/4 e/2 d/4 | e/8 e/2 f/2 g/4`;
  const DC = `d5/6 c#/2 d/4 f/4 | e/6 c#/2 a4/8 | bb/6 c5/2 d/4 bb4/4 | a/12 -/4
    | g5/6 f/2 e/4 bb4/4 | f5/6 e/2 d/4 a4/4 | bb/4 d5/4 c#/4 e/4 | d/12 -/4`;
  const DCA = "Dm Cm,Gm Gm Dm,A7 | Dm C7 Gm,A7 Dm";
  const DCB = "Bbmaj7 C Fmaj7 Dm | Gm Ebmaj7 Dm/A,Bbmaj7 A7";
  const DCC = "Bbmaj7 A7 Gm Dm/A | C7 Dm Gm,A7 Dm";
  const MINOR = "D E F G A Bb C";
  const STEPS = bass(["R/2' -/6 R/2' -/6", "R/2' -/6 R/2' -/2 w/2' -/2"]);
  const PROWL = bass(["R/2' -/4 R/2' R/2' -/6", "R/2' -/4 R/2' R/2' -/2 w/2' -/2"]);
  const HEART = "K--K------------";
  return song({
    name: "Big Sky Road", where: "The big field, with the castle at the far side", by: "New", tempo: 128, bar: 16, mode: "D E F# G A B C", fight: "fight",
    full: [
      { intro: true, chords: "Dadd9 Cadd9 G/B A7sus4", band: { lute: [8, play(GALLOP)], strings: [7, pad(57, 76, 4)], bass: [8, bass("R/6 R/2 R/4 w/4")], horn: [7, "a4/8 d5/8 | g/12 e/4 | d/8 g/8 | a/16"], drum: [4, beat("--h---h---h---h-", { 3: KIT, 4: ["k---n---r-rrrrrr"] })] } },
      { chords: FIELD_CA, band: { trumpet: [10, FIELD_A], horn: [7, under(5, { least: 2 })], lute: [8, play(GALLOP)], strings: [6, pad(57, 76)], flute: [6, answer(76, 88)], bass: [9, bass(["R/4 R/2 R/2 V/4 w/4"])], drum: [5, beat(KIT, { 1: ["z---n---k-k-n---", "--hhh-hhh-hhh-hh"], 8: ["k---n---k-n-nnnn"] })] } },
      { chords: FIELD_CA, band: { fiddle: [10, FIELD_A], whistle: [7, same(12)], horn: [6, thread(52, 66)], lute: [7, play(GALLOP)], cittern: [6, play(RUN)], strings: [6, pad(55, 74)], bass: [9, bass(["R/4 O/2 R/2 V/4 w/4", "R/4 R/2 T/2 V/4 w/4"])], drum: [5, beat(KIT, { 8: ["k---n---q-q-QQQQ"] })] } },
      { chords: CB, mode: "D E F G A B C", band: { flute: [10, B], ocarina: [7, under(3, { least: 2 })], trumpet: [6, answer(67, 79, { least: 5, most: 4 })], horn: [6, pad(50, 65)], strings: [7, pad(57, 76, 4)], harp: [6, play(RUN)], lute: [6, play("-/2 u/2 -/2 u/2 -/2 u/2 -/2 u/2")], bass: [9, bass(["R/2 R/2 O/2 R/2 R/2 R/2 V/2 w/2"])], drum: [5, beat(["k---n-k---k-n---", "h-hhh-hhh-hhh-hh"], { 4: ["k---n---q-q-Q-Q-"], 8: ["k-k-n-n-rrrrrrrr"] })] } },
      { chords: FIELD_CA, band: { trumpet: [10, FIELD_A], fiddle: [7, under(4, { least: 2 })], horn: [6, thread(50, 64)], lute: [7, play(GALLOP)], strings: [7, pad(55, 74, 4)], bass: [9, bass(["R/4 O/2 R/2 V/4 w/4"])], drum: [6, beat(["k---n---k-k-n---", "h-hhh-hhh-hhh-hh", "--------j-------"], { 1: ["z---n---k-k-n---"], 5: ["z---n---k-k-n---", "--hhh-hhh-hhh-hh"], 8: ["k---n-----------"] })] } },
      { chords: CC, mode: "D E F# G A B C#", band: { ocarina: [10, C], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2 4/2 3/2", "0/2 2/2 3/2 5/2 6/2 5/2 3/2 2/2"])], fiddle: [7, answer(67, 79)], strings: [6, pad(55, 74, 4)], cello: [6, thread(48, 60)], bass: [7, bass(["R/12 w/4"])], glass: [4, play("-/8 5/4 6/4")], drum: [3, beat("K-------h-------", { 7: ["K---h---K---h---"], 8: ["k---n---r-r-rrrr"] })] } },
    ],
    few: [
      { intro: true, chords: "Dadd9 Cadd9 G/B A7sus4", band: { lute: [8, play(GALLOP, {}, { n: 3 })], horn: [7, "a4/8 d5/8 | g/12 e/4 | d/8 g/8 | a/16"] } },
      { chords: FIELD_CA, band: { trumpet: [10, FIELD_A], lute: [8, play(GALLOP, {}, { n: 3 })], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [4, beat(FEW_KIT, { 8: "k---n---k-n-n---" })] } },
      { chords: FIELD_CA, band: { fiddle: [10, FIELD_A], horn: [7, thread(52, 66)], lute: [8, play(GALLOP, {}, { n: 3 })], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [4, beat([FEW_KIT, "--h---h---h---h-"])] } },
      { chords: CB, mode: "D E F G A B C", band: { flute: [10, B], harp: [8, play(RUN)], strings: [7, pad(57, 74)], bass: [8, bass(["R/12 w/4"], { 8: "R/4 R/4 V/4 w/4" })] } },
      { chords: FIELD_CA, band: { trumpet: [10, FIELD_A], fiddle: [7, under(4, { least: 2 })], lute: [8, play(GALLOP, {}, { n: 3 })], strings: [6, pad(57, 74)], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [5, beat([FEW_KIT, "--h---h---h---h-"], { 1: "z---n---k-k-n---", 8: "k---n-----------" })] } },
      { chords: CC, mode: "D E F# G A B C#", band: { ocarina: [10, C], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2 4/2 3/2", "0/2 2/2 3/2 5/2 6/2 5/2 3/2 2/2"])], cello: [7, thread(50, 62)] } },
    ],
    near: [
      { intro: true, chords: "Dm Gm C7 A7", mode: MINOR, band: { bass: [8, STEPS], ghosts: [4, pad(57, 72, 2)] } },
      { chords: DCA, mode: MINOR, band: { ocarina: [10, DA], bass: [8, STEPS], ghosts: [4, pad(55, 70, 2)] } },
      { chords: DCA, mode: MINOR, band: { fiddle: [10, DA], bass: [8, STEPS], cello: [6, thread(48, 60)] } },
      { chords: DCB, mode: MINOR, band: { flute: [10, DB], ghosts: [5, pad(55, 72, 2)], bass: [8, STEPS] } },
      { chords: DCA, mode: MINOR, band: { horn: [10, DA], cello: [6, thread(48, 60)], bass: [8, STEPS] } },
      { chords: DCC, mode: MINOR, band: { ocarina: [10, DC], ghosts: [5, pad(55, 70, 2)], bass: [7, STEPS] } },
    ],
    close: [
      { intro: true, chords: "Dm Gm C7 A7", mode: MINOR, band: { bass: [8, PROWL], ghosts: [5, pad(57, 74)], drum: [3, beat(HEART)] } },
      { chords: DCA, mode: MINOR, band: { ocarina: [10, DA], horn: [6, same(-12)], bass: [8, PROWL], ghosts: [5, pad(55, 72)], drum: [3, beat(HEART)] } },
      { chords: DCA, mode: MINOR, band: { fiddle: [10, DA], strings: [6, pad(55, 70)], bass: [8, PROWL], cello: [6, thread(48, 60)], drum: [3, beat(HEART)] } },
      { chords: DCB, mode: MINOR, band: { flute: [10, DB], choir: [5, pad(55, 72)], cello: [6, thread(48, 60)], bass: [8, PROWL], drum: [3, beat(HEART)] } },
      { chords: DCA, mode: MINOR, band: { horn: [10, DA], fiddle: [6, thread(64, 76)], strings: [6, pad(55, 70)], bass: [8, PROWL], drum: [3, beat([HEART, "--h---h---h---h-"], { 8: "K---------------" })] } },
      { chords: DCC, mode: MINOR, band: { ocarina: [10, DC], ghosts: [5, pad(55, 70)], cello: [6, thread(48, 60)], bass: [8, PROWL], drum: [3, beat(HEART)] } },
    ],
  });
};

/* ---------- the big field again, slower: a waltz in F, with room in it ----------
   One to hold up beside Big Sky Road. A piano on its own to begin with,
   strings and a flute later, and a beat of nothing where a singer would
   breathe. It goes somewhere sadder for eight bars, and comes back. */

const meadow = () => {
  const HEAD = "a5/8 bb/2 a/2 | g/4 d/8 | c/4 d/4 g/4 | a/8 -/4 | bb/8 c6/2 bb5/2 | a/4 e/8 | f/4 a/4 c6/4 | g5/8 -/4";
  const TOP = "a5/8 bb/2 a/2 | g/4 d/8 | f/4 bb/4 c6/4 | d6/8 -/4 | c6/6 a5/2 f/4 | g/8 d/4";
  const END = `${TOP} | e5/8 g/4 | f/8 -/4`;
  const B = "f5/8 e/2 d/2 | g/6 f/2 e/4 | c/2 f/2 a/8 | a/2 g/2 d/4 -/4 | bb4/2 d5/2 f/8 | g/4 e/4 c/4 | d/2 f/2 bb/8 | c6/4 bb5/4 -/4";
  const C = "ab5/8 bb/2 ab/2 | g/4 eb/8 | f/4 ab/4 bb/4 | c6/8 -/4 | bb5/6 a/2 g/4 | c/4 f/4 a/4 | bb/4 a/4 d/4 | g/8 -/4";
  const CHEAD = "Fadd9 Bb6 F/A Bbmaj7 | Gm7 Am7 Dm7 Cadd9";
  const CTOP = "Fadd9 Ebmaj7 Bbadd9 Gm7 F/C Gm7";
  const CEND = `${CTOP} C7 Fadd9`;
  const CB = "Dm7 C/E Fmaj7 Bbmaj7 | Gm7 Am7 Bb6 C7sus4,C7sus4,C7";
  const CC = "Dbmaj7 Ebadd9 Bbm7 Ab | Gm7 F/A Bb6 C7sus4,C7sus4,C7";
  // The left hand, all written out: with nobody on the bass, it has to say
  // where home is. It lets go wherever the tune does.
  const LH = "f2/2 c3/2 g/2 a/2 g/2 c/2 | bb2/2 f3/2 d4/8 | a2/2 f3/2 c4/2 f3/2 a/2 c4/2 | bb2/2 f3/2 d4/4 -/4 | g2/2 d3/2 bb/2 f/2 bb/2 d/2 | a2/2 e3/2 c4/8 | d3/2 a/2 f/2 c4/2 a3/2 f/2 | c3/2 g/2 e4/4 -/4";
  const LT = "f2/2 c3/2 g/2 a/2 g/2 c/2 | eb2/2 bb/2 g3/8 | bb2/2 f3/2 c4/2 d/2 c/2 f3/2 | g2/2 d3/2 bb/4 -/4 | c3/2 a/2 f4/2 c/2 a3/2 c4/2 | g2/2 d3/2 bb/8";
  const LE = `${LT} | c3/2 bb/2 e4/8 | f2/2 c3/2 a/4 -/4`;
  const LB = "d2/2 a/2 f3/8 | e2/2 c3/2 g/8 | f2/2 c3/2 a/8 | bb2/2 f3/2 a/4 -/4 | g2/2 d3/2 f/8 | a2/2 e3/2 g/8 | bb2/2 d3/2 f/8 | c3/2 g/2 f/4 -/4";
  const LC = "db3/2 ab/2 c4/2 f/2 c/2 ab3/2 | eb3/2 bb/2 f4/2 g/2 f/2 bb3/2 | bb2/2 f3/2 db4/2 ab/2 db/2 f3/2 | ab2/2 eb3/2 c4/4 -/4 | g2/2 d3/2 bb/2 f4/2 d/2 bb3/2 | a2/2 f3/2 c4/2 f/2 c/2 f3/2 | bb2/2 f3/2 d4/2 g3/2 d4/2 f3/2 | c3/2 g/2 f4/4 e/4";
  const LI = "f2/2 c3/2 g/2 a/2 g/2 c/2 | bb2/2 f3/2 d4/8 | f2/2 c3/2 g/2 a/2 g/2 c/2 | bb2/2 f3/2 d4/4 -/4";
  const one = { chords: `${CHEAD} | ${CTOP} Bbmaj7 C7sus4` };
  const ONE = `${HEAD} | ${TOP} | f5/8 d/4 | g/8 -/4`; // left open the first time
  const L1 = `${LH} | ${LT} | bb2/2 f3/2 d4/8 | c3/2 g/2 bb/4 -/4`;
  const two = { chords: `${CHEAD} | ${CEND}` };
  const TWO = `${HEAD} | ${END}`;
  const L2 = `${LH} | ${LE}`;
  const SAD = "F G Ab Bb C Db Eb E A D";
  const ROOTS = bass(["R/12", "R/8 w/4"]);
  const HUSH = { 4: "-/12", 8: "-/12", 12: "-/12", 16: "-/12" };
  const DROPS = ["-/6 4/2 5/2 6/2", "-/6 6/2 5/2 4/2"];
  // With a monster about. The same tune, in the minor, on a piano that's
  // gone a little out of tune, and one bar that isn't where it should be.
  const DHEAD = "ab5/8 bb/2 ab/2 | g/4 db/8 | c/4 db/4 g/4 | ab/8 -/4 | bb/8 c6/2 bb5/2 | ab/4 eb/8 | f/4 ab/4 c6/4 | g5/8 -/4";
  const DTOP = "ab5/8 bb/2 ab/2 | gb/4 db/8 | f/4 bb/4 c6/4 | db6/8 -/4 | c6/6 ab5/2 f/4 | g/8 db/4";
  const DEND = `${DTOP} | e5/8 g/4 | f/8 -/4`;
  const DB = "f5/8 eb/2 db/2 | g/6 f/2 e/4 | c/2 f/2 ab/8 | ab/2 g/2 db/4 -/4 | bb4/2 db5/2 f/8 | g/4 e/4 c/4 | db/2 f/2 bb/8 | c6/4 bb5/4 -/4";
  const DC = "ab5/8 bb/2 ab/2 | g/4 eb/8 | f/4 ab/4 bb/4 | c6/8 -/4 | bb5/6 ab/2 g/4 | c/4 f/4 ab/4 | bb/4 ab/4 db/4 | g/8 -/4";
  const DCHEAD = "Fm Bbm6 C7/E Dbmaj7 | Bbm7 Abmaj7 Fm C7";
  const DCTOP = "Fm Gbmaj7 Bbm Bbm6 Fm/C Bbm6";
  const D1 = { chords: `${DCHEAD} | ${DCTOP} Dbmaj7 C7` };
  const D2 = { chords: `${DCHEAD} | ${DCTOP} C7 Fm` };
  const D3 = { chords: "Bbm7 C7/E Fm Dbmaj7 | Bbm7 C7 Bbm7 C7" };
  const D4 = { chords: "Dbmaj7 Eb Bbm7 Fm/C | Bbm6 Fm/Ab Bbm7 C7" };
  const D5 = { chords: `${DCTOP} C7 Fm` };
  const D1T = `${DHEAD} | ${DTOP} | f5/8 db/4 | g/8 -/4`;
  const D2T = `${DHEAD} | ${DEND}`;
  const MINOR = "F G Ab Bb C Db Eb";
  const BEATS = bass(["R/2' R/2' -/8", "R/12"]);
  const CREEP = bass(["R/2' R/2' -/8", "R/2' R/2' -/4 w/2' -/2"]);
  const HEART = "KK----------";
  const LURK = ["-/6 5/2 4/4", "-/12"];
  return song({
    name: "The Grass Goes On", where: "The big field too, in no hurry. One to compare", by: "New", tempo: 92, bar: 12, mode: "F G A Bb C D E", hall: 1.35, fight: "fight",
    full: [
      { intro: true, chords: "Fadd9 Bb6 Fadd9 Bb6", band: { piano2: [8, LI] } },
      { ...one, band: { piano: [10, ONE], piano2: [8, L1], cello: [6, thread(50, 62)], strings: [5, pad(57, 72)] } },
      { ...two, band: { flute: [10, TWO], fiddle: [6, under(4, { least: 4 })], piano2: [8, L2], harp: [6, play(DROPS, HUSH)], strings: [7, pad(57, 74, 4)], horn: [6, thread(52, 64)], bass: [8, ROOTS], drum: [2, beat(["K-----------", "----h---h---"], { 8: "K-----------", 16: "K-----------" })] } },
      { chords: CB, band: { cello: [11, low(B)], piano2: [7, LB], strings: [7, pad(60, 76)], bass: [7, ROOTS], drum: [2, beat(["K-----------", "----h---h---"], { 4: "K-----------", 8: "K-----------" })] } },
      { chords: CC, mode: SAD, band: { fiddle: [10, C], flute: [6, under(3, { least: 4 })], harp: [7, LC], strings: [8, pad(57, 74, 4)], cello: [7, thread(48, 60)], bass: [8, ROOTS], drum: [2, beat("K-----------", { 7: "K-------d---", 8: "K---d---d-d-" })] } },
      { chords: CEND, band: { fiddle: [10, END], horn: [7, same(-12)], piano2: [8, LE], harp: [6, play(DROPS, { 4: "-/12", 8: "-/12" })], strings: [8, pad(57, 74, 4)], bass: [9, bass(["R/8 V/4", "R/8 w/4"], { 8: "R/12" })], drum: [3, beat(["K---d---d---", "----h---h---"], { 1: ["K---d---d---", "y-----------"], 8: "K-----------" })] } },
    ],
    few: [
      { intro: true, chords: "Fadd9 Bb6 Fadd9 Bb6", band: { piano2: [8, LI] } },
      { ...one, band: { piano: [10, ONE], piano2: [8, L1], cello: [6, thread(50, 62)] } },
      { ...two, band: { flute: [10, TWO], piano2: [8, L2], strings: [7, pad(57, 72)], bass: [7, ROOTS] } },
      { chords: CB, band: { cello: [11, low(B)], piano2: [8, LB], strings: [6, pad(60, 76)] } },
      { chords: CC, mode: SAD, band: { fiddle: [10, C], harp: [8, LC], strings: [7, pad(57, 72)], bass: [7, ROOTS] } },
      { chords: CEND, band: { fiddle: [10, END], horn: [6, same(-12)], piano2: [8, LE], strings: [7, pad(57, 72)], bass: [8, ROOTS] } },
    ],
    near: [
      { intro: true, chords: "Fm Dbmaj7 Fm Dbmaj7", mode: MINOR, band: { bass: [8, BEATS], ghosts: [4, pad(57, 72, 2)] } },
      { ...D1, mode: MINOR, band: { oldpiano: [10, D1T], bass: [8, BEATS], ghosts: [4, pad(55, 70, 2)] } },
      { ...D2, mode: MINOR, band: { flute: [10, D2T], oldpiano2: [6, play(LURK)], bass: [8, BEATS], ghosts: [4, pad(55, 70, 2)] } },
      { ...D3, mode: MINOR, band: { cello: [11, low(DB)], bass: [7, BEATS], ghosts: [4, pad(60, 74, 2)] } },
      { ...D4, mode: MINOR, band: { fiddle: [10, DC], oldpiano2: [6, play(LURK)], bass: [8, BEATS], cello: [6, thread(48, 60)] } },
      { ...D5, mode: MINOR, band: { fiddle: [10, DEND], bass: [8, BEATS], ghosts: [4, pad(55, 70, 2)] } },
    ],
    close: [
      { intro: true, chords: "Fm Dbmaj7 Fm Dbmaj7", mode: MINOR, band: { bass: [8, CREEP], ghosts: [5, pad(57, 74)], drum: [3, beat(HEART)] } },
      { ...D1, mode: MINOR, band: { oldpiano: [10, D1T], cello: [6, thread(48, 60)], ghosts: [5, pad(55, 70)], bass: [8, CREEP], drum: [3, beat(HEART)] } },
      { ...D2, mode: MINOR, band: { flute: [10, D2T], oldpiano2: [6, play(LURK)], strings: [6, pad(55, 70)], bass: [8, CREEP], drum: [3, beat(HEART)] } },
      { ...D3, mode: MINOR, band: { cello: [11, low(DB)], choir: [5, pad(60, 76)], oldpiano2: [6, play(LURK)], bass: [7, CREEP], drum: [3, beat(HEART)] } },
      { ...D4, mode: MINOR, band: { fiddle: [10, DC], strings: [6, pad(55, 70)], cello: [6, thread(48, 60)], bass: [8, CREEP], drum: [3, beat(HEART)] } },
      { ...D5, mode: MINOR, band: { fiddle: [10, DEND], horn: [6, same(-12)], strings: [6, pad(55, 72)], bass: [8, CREEP], drum: [3, beat(HEART, { 8: "K-----------" })] } },
    ],
  });
};

/* ================ the castle ================ */

/* ---------- the grounds: a waltz at dusk, in the old D mode ---------- */

const grounds = () => {
  const A = "a5/4 g/2 f/2 e/2 f/2 | d/6 b4/2 d5/4 | e/4 d/2 c/2 g4/4 | a/8 -/2 c5/2 | d/4 e/2 f/2 a/4 | c6/6 a5/2 f/4 | g/4 e/4 c#/4 | d/10 -/2";
  const B = "f5/4 a/6 g/2 | g/8 e/4 | g/4 c6/6 b5/2 | a/10 -/2 | bb/4 a/2 g/2 d/4 | e/4 g/4 bb/4 | a/4 f/4 g/4 | e/6 c#/2 e/4";
  const C = `d5/2 e/2 f/2 a/2 f/2 e/2 | f/4 d/6 -/2 | g/2 b/2 a/2 g/2 d/4 | d/4 bb4/6 -/2
    | c6/2 a5/2 f/2 a/2 c6/4 | bb5/2 a/2 g/2 f/2 d/4 | e/2 g/2 bb/2 g/2 e/4 | a/4 g/2 e/2 c#/4`;
  const CA = "Dm9 G/B Cadd9 Am7 | Dm7 Fmaj7 Em7,Em7,A7 Dmadd9";
  const CB = "Bbmaj7 C Am7 Dm7 | Gm7 C7/G Fmaj7,Fmaj7,Em7b5 A7";
  const CC = "Dm Dm/C G/B Bbmaj7 | F/A Gm7 Em7b5 A7";
  const OOM = ["l/2 -/2 u/2' -/2 u/2' -/2", "l/2 -/2 u/2' u/2' -/2 u/2'"];
  const M = { b: "bb" };
  const DA = [bend(A, M).replace("e/4 d/2 c/2 g4/4", "eb/4 d/2 c/2 g4/4"), "Dm Gm/Bb Cm Am7 | Dm Fmaj7 Em7b5,Em7b5,A7 Dm"];
  return song({
    name: "Under the Hedge", where: "The castle gardens", by: "New", tempo: 120, bar: 12, mode: "D E F G A B C", fight: "duel", calm: true,
    full: [
      { intro: true, chords: "Dm9 G/B Bbmaj7 A7sus4,A7sus4,A7", band: { pizz: [8, play(["4/2' -/2 5/2' 6/2' -/2 5/2'", "6/2' -/2 5/2' 4/2' -/2 5/2'"])], lute: [7, play(OOM)], bass: [7, bass("R/8 w/4")] } },
      { chords: CA, band: { ocarina: [10, A], lute: [8, play(OOM, { 8: "0/2 1/2 2/2 3/2 4/2 5/2" })], pizz: [6, play(["-/2 5/2' -/2 6/2' -/2 4/2'", "-/2 4/2' 5/2' -/2 6/2' -/2"])], cello: [6, thread(50, 62)], bass: [7, bass(["R/8 V/4", "R/8 w/4"])], drum: [3, beat("K---h---h---", { 8: "K---t-t-tttt" })] } },
      { chords: CA, band: { flute: [10, A], fiddle: [7, under(3)], harp: [7, play(["0/2 2/2 4/2 5/2 4/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2"])], lute: [6, play(OOM)], squeeze: [5, pad(55, 72)], glass: [5, answer(83, 95, { most: 4 })], bass: [8, bass(["R/4 V/4 O/4", "R/4 V/4 w/4"])], drum: [4, beat(["K---t---t---", "--h---h---h-"], { 8: ["K---t-t-tttt"] })] } },
      { chords: CB, mode: "D E F G A Bb C", band: { fiddle: [10, B], ocarina: [8, answer(74, 88, { least: 10 })], horn: [6, pad(50, 67)], strings: [7, pad(57, 76)], lute: [7, play(["0/2 2/2 3/2 4/2 3/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2"])], pizz: [5, play("-/2 u/2' -/2 u/2' -/2 u/2'")], bass: [8, bass(["R/4 V/4 w/4", "R/4 T/4 w/4"])], drum: [4, beat(["k---t---t---", "--h-h-h-h-h-"], { 4: ["k---t-t-t-tt"], 8: ["k-t-t-rrrrrr"] })] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(4, { least: 2 })], horn: [6, thread(52, 65)], lute: [7, play(OOM)], strings: [6, pad(55, 74)], squeeze: [5, play("-/4 c/2' -/2 c/2' -/2")], bass: [9, bass(["R/4 V/4 O/4", "R/4 V/4 w/4"])], drum: [3, beat("K---h---h---", { 8: "K-----------" })] } },
      { chords: CC, mode: "D E F G A Bb C", band: { pizz2: [13, C], harp: [6, play("0/4 2/4 3/4")], ocarina: [7, thread(74, 86)], strings: [6, pad(53, 70)], cello: [6, bass("R/12", {}, { lo: 45, hi: 57 })], drum: [3, beat("----h---h---", { 8: "K-t-t-tttttt" })] } },
    ],
    dark: {
      intro: "Dm Gm/Bb Bbmaj7 A7sus4,A7sus4,A7", mode: "D E F G A Bb C",
      parts: [DA, DA, [bend(B, M), "Bbmaj7 C Am7 Dm | Gm7 C7/G Dm,Dm,Em7b5 A7"], DA, [bend(C, M), "Dm Dm/C Gm/Bb Bbmaj7 | F/A Gm7 Em7b5 A7"]],
      step: ["R/2' -/10", "R/2' -/6 V/2' -/2"], creep: ["R/2' R/2' -/4 w/2' -/2"], heart: "KK----------",
      colour: ["pizz", 6, play(["-/4 u/2' -/2 u/2' -/2", "-/12"])],
    },
    few: [
      { intro: true, chords: "Dm9 G/B Bbmaj7 A7sus4,A7sus4,A7", band: { lute: [8, play(OOM)] } },
      { chords: CA, band: { ocarina: [10, A], lute: [8, play(OOM)], bass: [7, bass(["R/12", "R/8 w/4"])] } },
      { chords: CA, band: { flute: [10, A], fiddle: [7, under(3)], harp: [8, play(["0/2 2/2 4/2 5/2 4/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2"])], bass: [8, bass(["R/8 w/4"])] } },
      { chords: CB, mode: "D E F G A Bb C", band: { fiddle: [10, B], ocarina: [8, answer(74, 88, { least: 10 })], strings: [7, pad(55, 72)], bass: [8, bass(["R/8 w/4"])] } },
      { chords: CA, band: { whistle: [10, A], fiddle: [7, under(4, { least: 2 })], lute: [8, play(OOM)], squeeze: [5, pad(55, 70)], bass: [8, bass(["R/8 w/4"])], drum: [3, beat("K---h---h---", { 8: "K-----------" })] } },
      { chords: CC, mode: "D E F G A Bb C", band: { pizz2: [13, C], ocarina: [7, thread(74, 86)], cello: [7, bass("R/12", {}, { lo: 45, hi: 57 })] } },
    ],
  });
};

/* ---------- the halls: on tiptoe, in G, stopping to listen ---------- */

const halls = () => {
  const A = `g5/2' -/2 bb/2' a/2' g/2' d/2' -/4 | g/2' -/2 bb/2' a/2' g/4 -/4 | f/2' -/2 bb/2' a/2' g/2' d/2' -/4 | e/2' -/2 g/2' bb/2' c6/4 -/4
    | bb5/2' -/2 g/2' eb/2' g/2' bb/2' d6/4 | d/2' c/2' bb5/2' a/2' bb/4 g/4 | c6/2' -/2 a5/2' c6/2' a5/4 f#/4 | g/2' -/2 d/2' -/2 g/2' -/6`;
  const B = `g5/6 f/2 eb/4 g/4 | a/6 g/2 f/8 | f/4 a/2 c6/4 a5/2 f/4 | bb/10 -/6
    | eb/6 d/2 c/4 eb/4 | f/6 eb/2 c/4 -/4 | d/4 f/2 bb/6 g/4 | c6/6 a5/2 f#/4 -/4`;
  const CA = "Gm Ebmaj7 Bb/F C7/E | Ebmaj7 Gm/D Am7b5,D7 Gm";
  const CB = "Ebmaj7 F6 Dm7 Gm7 | Cm7 F7 Bbmaj7,Ebmaj7 Am7b5,D7";
  const CREEP = ["-/4 c/2' -/6 c/2' c/2'", "-/4 c/2' -/2 c/2' -/2 c/2' -/2"];
  const DROP = ["-/8 6/2' 5/2' 4/2' -/2", "-/10 5/2' 6/2' 7/2'"];
  const TIPTOE = "R/2' -/4 V/2' R/2' -/4 w/2'";
  const DA = [A.replace("g/2' -/2 bb/2' a/2' g/4 -/4", "g/2' -/2 bb/2' ab/2' g/4 -/4").replace("e/2' -/2 g/2' bb/2'", "eb/2' -/2 g/2' bb/2'"), "Gm Abmaj7 Bb/F Cm/Eb | Ebmaj7 Gm/D Am7b5,D7 Gm"];
  return song({
    name: "Polished Boots", where: "The castle halls", by: "New", tempo: 116, bar: 16, mode: "G A Bb C D Eb F", fight: "duel",
    full: [
      { intro: true, chords: "Gm Ebmaj7 Bb/F Am7b5,D7", band: { bass: [9, bass(["R/2' -/4 V/2' R/2' -/4 w/2'"])], pizz: [6, play(CREEP)], drum: [3, beat("K---x---K---x-X-", { 4: "K---x---K-x-xxxx" })] } },
      { chords: CA, band: { marimba: [11, A], pizz: [7, play(CREEP)], lute: [6, play(DROP)], bass: [8, bass(["R/2' -/4 V/2' R/2' -/4 w/2'"])], cello: [5, thread(50, 62)], drum: [4, beat("K---x---K---x-X-", { 4: "K---x---K-x-xxxx", 8: "K---x---w-w-w---" })] } },
      { chords: CA, band: { ocarina: [10, A], fiddle: [6, thread(62, 74)], pizz: [7, play(CREEP)], marimba: [7, play(DROP)], squeeze: [5, play("-/6 c/2' -/6 c/2'")], bass: [8, bass(["R/2' -/2 R/2' V/2' R/2' -/2 O/2' w/2'"])], drum: [4, beat(["K---x---K---x-X-", "--h---h---h---h-"], { 8: ["K---x---w-w-wwww"] })] } },
      { chords: CB, band: { flute: [10, B], fiddle: [8, answer(67, 79, { least: 4 })], horn: [6, pad(50, 67)], strings: [7, pad(57, 76)], harp: [6, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"])], pizz: [6, play("-/2 u/2' -/2 u/2' -/2 u/2' -/2 u/2'")], bass: [8, bass(["R/4 V/4 O/4 w/4", "R/4 T/4 V/4 w/4"])], drum: [4, beat(["k---n---k-k-n---", "--h---h---h---h-"], { 4: ["k---n---k-n-nnnn"], 8: ["k---n---r-r-rrrr"] })] } },
      { chords: CA, band: { fiddle: [10, A], horn: [5, under(8, { least: 4 })], pizz: [7, play(CREEP)], marimba: [7, play(DROP)], cello: [6, thread(48, 60)], bass: [9, bass(["R/2' -/2 R/2' V/2' R/2' -/2 O/2' w/2'"])], drum: [5, beat(["k---n---k-k-n-x-", "h-h-h-h-h-h-h-h-"], { 4: ["k---n---k-n-xxxx"], 8: ["k---n---c-------"] })] } },
      { up: 5, chords: CA, band: { pizz2: [13, low(A)], bass: [8, bass(["R/2' -/4 V/2' R/2' -/4 w/2'"], {}, { lo: 36, hi: 50 })], glass: [5, play(DROP)], ghosts: [4, pad(55, 72, 2)], drum: [3, beat("K---x-------X-X-", { 4: "K-------x-x-xxxx", 7: "K---x-----------", 8: "--------w-w-wwww" })] } },
    ],
    dark: {
      intro: "Gm Abmaj7 Bb/F Am7b5,D7", mode: "G A Bb C D Eb F",
      parts: [DA, DA, [B, "Ebmaj7 F Dm7 Gm7 | Cm7 F7 Bbmaj7,Ebmaj7 Am7b5,D7"], DA, [low(DA[0]), DA[1]]],
      step: ["R/2' -/4 V/2' -/8", "R/2' -/14"], creep: [TIPTOE], heart: "K--K--------x---",
      colour: ["marimba", 5, play(["-/10 5/2' 6/2' -/2", "-/16"])],
    },
    few: [
      { intro: true, chords: "Gm Ebmaj7 Bb/F Am7b5,D7", band: { bass: [9, bass(TIPTOE)], drum: [3, beat("----x-------x-X-")] } },
      { chords: CA, band: { marimba: [11, A], bass: [8, bass(TIPTOE)], pizz: [7, play(CREEP)] } },
      { chords: CA, band: { ocarina: [10, A], marimba: [7, play(DROP)], pizz: [7, play(CREEP)], bass: [8, bass(TIPTOE)], drum: [3, beat("K---x---K---x-X-", { 8: "K---x---w-w-w---" })] } },
      { chords: CB, band: { flute: [10, B], fiddle: [7, answer(67, 79, { least: 6 })], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"])], bass: [8, bass(["R/8 V/4 w/4"])] } },
      { chords: CA, band: { fiddle: [10, A], horn: [6, under(8, { least: 4 })], marimba: [7, play(DROP)], pizz: [7, play(CREEP)], bass: [9, bass(TIPTOE)], drum: [4, beat("K---n---K---n-x-", { 8: "K---n---c-------" })] } },
      { up: 5, chords: CA, band: { pizz2: [13, low(A)], bass: [8, bass(TIPTOE, {}, { lo: 36, hi: 50 })], ghosts: [5, pad(55, 72, 2)], drum: [3, beat("----x-------X-X-", { 7: "----x-----------", 8: "--------w-w-w---" })] } },
    ],
  });
};

/* ---------- the cellars: slow, in A, with a lot of dark round it ---------- */

const cellars = () => {
  const A = `e5/6 d/2 c/4 b4/4 | c5/6 b4/2 a/8 | d5/6 c/2 bb4/4 a/4 | b/8 g#/6 -/2
    | e5/6 f/2 g/4 e/4 | g/6 e/2 c/4 d/4 | e/6 c/2 a4/4 c5/4 | b4/8 g#/4 -/4`;
  const Z = `e5/6 d/2 c/4 b4/4 | c5/6 b4/2 a/8 | d5/6 c/2 bb4/4 a/4 | b/8 g#/6 -/2
    | e5/6 f/2 g/4 e/4 | g/6 e/2 c/4 d/4 | e/4 c/4 a4/4 b/4 | a/12 -/4`;
  const B = `a5/6 g#/2 a/4 -/4 | ab/8 -/8 | g/6 f#/2 g/4 -/4 | e/8 c#/6 -/2 | f/6 e/2 d/4 a4/4 | g5/6 e/2 c#/8 | e/6 c/2 a4/8 | g#/10 -/6`;
  const CA = "Amadd9 Fmaj7 Bb/D E7sus4,E7 | Am7 C/G F#m7b5,Fmaj7 E7sus4,E7";
  const CZ = "Amadd9 Fmaj7/A Bb/D E7sus4,E7/G# | Am7/G C/G Fmaj7,E7sus4 Amadd9";
  const CB = "Am Fm/Ab Gm A7 | Dm9 Bbdim7 Am/E E7";
  const WET = ["0/2 1/2 2/2 4/2 3/2 2/2 1/2 2/2", "0/2 2/2 3/2 5/2 4/2 3/2 2/2 1/2"];
  const M = { b: "bb" };
  const DA = [bend(A, M, [1, 2]), "Am Fmaj7 Bb/D E7sus4,E7 | Am7 C/G Am,Fmaj7 E7sus4,E7"];
  const DZ = [bend(Z, M, [1, 2]), "Am Fmaj7/A Bb/D E7sus4,E7/G# | Am7/G C/G Fmaj7,E7sus4 Am"];
  return song({
    name: "What the Drain Said", where: "The cellars, and anywhere dark", by: "New", tempo: 84, bar: 16, mode: "A B C D E F G", hall: 1.5, fight: "duel", calm: true,
    full: [
      { intro: true, chords: "Amadd9 Fmaj7/A", band: { dulcimer: [8, play(WET)], glass: [5, play("-/10 6/2 5/4", { 2: "-/6 7/2 6/8" })], drum: [2, beat("b---------w---w-")] } },
      { chords: CA, band: { pan: [10, A], dulcimer: [8, play(WET)], cello: [7, thread(46, 60)], glass: [5, play(["-/10 6/2 5/4", "-/14 7/2", "-/6 5/2 6/8", "-/16"])], drum: [2, beat(["b---------w---w-", "b-----w-------w-"])] } },
      { chords: CZ, band: { ocarina: [10, Z], fiddle: [6, under(5, { least: 4 })], dulcimer: [7, play(WET)], ghosts: [5, pad(55, 72)], cello: [6, thread(46, 58)], pizz: [6, bass(["R/4' -/4 V/2' -/4 w/2'"])], marimba: [5, play(["-/6 5/2' -/6 4/2'", "-/2 6/2' -/6 5/2' -/4"])], glass: [4, answer(83, 95, { least: 8 })], drum: [3, beat(["b-------h-w---w-", "b-----w-h-----w-"], { 8: "b-------w-w-w-ww" })] } },
      { chords: CB, mode: "D E F G A Bb C", band: { fiddle: [10, B], ocarina: [7, answer(72, 84, { least: 8 })], choir: [5, pad(55, 74, 4)], dulcimer: [7, play(["0/2 2/2 4/2 5/2 6/2 5/2 4/2 2/2"])], bass: [8, bass(["R/6 R/2 V/4 w/4"])], drum: [3, beat(["b-------h-----h-", "----e-------e-ee"], { 8: ["b---q---Q-Q-qqqq"] })] } },
      { chords: CZ, band: { flute: [10, Z], ghosts2: [6, same(-12)], ghosts: [5, pad(57, 74)], dulcimer: [7, play(WET)], strings: [6, pad(52, 70, 4)], cello: [6, thread(46, 58)], pizz: [6, bass(["R/4' -/4 V/2' -/4 w/2'"])], tower: [5, play("2/8 -/8", { 2: "-/16", 4: "-/16", 6: "-/16", 8: "-/16" })], drum: [3, beat(["b-------h-w---w-", "b-----w-h-----w-"], { 8: "b---------------" })] } },
    ],
    dark: {
      intro: "Am Fmaj7/A", mode: "A B C D E F G",
      parts: [DA, DZ, [B, CB, "D E F G A Bb C"], DZ],
      step: ["R/2' -/14", "R/2' -/6 V/2' -/6"], creep: ["R/2' R/2' -/6 V/2' -/4"], heart: "KK--------------",
      colour: ["dulcimer", 5, play(["-/4 2/2 4/2 3/8", "-/16"])],
    },
    few: [
      { intro: true, chords: "Amadd9 Fmaj7/A", band: { dulcimer: [8, play(WET)], drum: [2, beat("b---------w-----")] } },
      { chords: CA, band: { pan: [10, A], dulcimer: [8, play(WET)], cello: [7, thread(46, 60)] } },
      { chords: CZ, band: { ocarina: [10, Z], glass: [5, answer(83, 95, { least: 8 })], ghosts: [5, pad(55, 72)], pizz: [7, bass(["R/4' -/4 V/2' -/4 w/2'"])], drum: [2, beat("b-------w-------")] } },
      { chords: CB, mode: "D E F G A Bb C", band: { fiddle: [10, B], ocarina: [7, answer(72, 84, { least: 8 })], strings: [7, pad(53, 70)], bass: [8, bass(["R/8 V/4 w/4"])] } },
      { chords: CZ, band: { flute: [10, Z], ghosts2: [6, same(-12)], dulcimer: [8, play(WET)], cello: [7, thread(46, 58)], tower: [5, play("2/8 -/8", { 2: "-/16", 4: "-/16", 6: "-/16", 8: "-/16" })] } },
    ],
  });
};

/* ---------- the tower: up a step every bar, and then up a key ---------- */

const tower = () => {
  const A = `a4/4 c5/2 e/4 d/2 c/4 | b4/4 d5/2 g/4 f/2 d/4 | c/4 e/2 g/4 f/2 e/4 | d/4 f#/2 a/6 -/4
    | e/4 g/2 b/4 a/2 g/4 | a/4 c6/2 a5/4 g/2 e/4 | d/4 g/2 b/6 g#/4 | a/12 -/4`;
  const B = `c6/6 b5/2 a/4 c6/4 | b5/6 a/2 g/8 | g/6 a/2 b/4 g/4 | a/4 e/2 c/6 -/4
    | f/4 a/2 c6/4 b5/2 a/4 | b/6 g/2 d/4 -/4 | e/4 g/2 c6/4 b5/2 a/4 | b/6 a/2 g#/4 -/4`;
  const TOP = "a5/8 c6/8 | b5/8 d6/8 | b5/8 a/8 | g#/12 -/4";
  const CA = "Amadd9 G/B Cmaj7 D | Em7 Fmaj7 Gadd9,E7/G# Am7";
  const CB = "Fmaj7 G6 Em7 Am7 | Dm7 G7 Cmaj7,Fmaj7 Bm7b5,E7";
  const SPIRAL = ["0/1 1/1 2/1 3/1 4/1 3/1 2/1 1/1 0/1 1/1 2/1 3/1 4/1 5/1 4/1 3/1", "0/1 2/1 3/1 4/1 5/1 4/1 3/1 2/1 0/1 2/1 3/1 5/1 6/1 5/1 3/1 2/1"];
  const TICK = ["-/2 u/2' -/2 u/2' -/2 u/2' u/2' -/2", "-/2 u/2' u/2' -/2 -/2 u/2' -/2 u/2'"];
  const KIT = ["k---t---k-k-t---", "--h-h-h---h-h-hh"];
  const M = { "f#": "f", b: "bb" };
  const DA = [bend(A, M, [2, 4]), "Am Gm/Bb Cmaj7 Dm | Em7 Fmaj7 G,E7/G# Am"];
  return song({
    name: "Three Hundred Steps", where: "Climbing the tower", by: "New", tempo: 126, bar: 16, mode: "A B C D E F G", hall: 1.2, fight: "duel",
    full: [
      { intro: true, chords: "Amadd9 G/B Cmaj7 E7sus4,E7", band: { dulcimer: [8, play(SPIRAL)], pizz: [7, bass("R/2' -/2 V/2' -/2 O/2' -/2 w/2' -/2")], drum: [3, beat("K-------K-------", { 4: "K---t---t-t-tttt" })] } },
      { chords: CA, band: { ocarina: [10, A], dulcimer: [7, play(SPIRAL)], pizz: [6, play(TICK)], cello: [6, thread(48, 60)], bass: [8, bass(["R/6 R/2 V/4 w/4"])], drum: [4, beat("K---t---K-K-t---", { 8: "K---t---t-t-tttt" })] } },
      { chords: CA, band: { fiddle: [10, A], flute: [7, under(4, { least: 2 })], dulcimer: [6, play(SPIRAL)], lute: [7, play(["c/2 u/2 2/2 u/2 c/2 u/2 3/2 u/2"])], horn: [6, thread(50, 64)], strings: [6, pad(57, 76)], bass: [9, bass(["R/4 R/2 O/2 V/4 w/4"])], drum: [5, beat(KIT, { 4: ["k---t---k-t-tttt"], 8: ["k---t---q-q-QQQQ"] })] } },
      { chords: CB, band: { trumpet: [10, B], ocarina: [7, answer(74, 88, { least: 4 })], horn: [6, under(5, { least: 4 })], strings: [7, pad(57, 76, 4)], dulcimer: [6, play(["0/2 2/2 4/2 5/2 6/2 5/2 4/2 2/2"])], cittern: [6, play(["-/2 4/1 5/1 6/2 5/2 -/2 5/1 6/1 7/2 5/2"])], bass: [9, bass(["R/2 R/2 O/2 R/2 V/2 V/2 O/2 w/2"])], drum: [5, beat(["k---n---k-k-n---", "h-hhh-hhh-hhh-hh"], { 4: ["k---n---k-n-nnnn"], 8: ["k---n---r-rrrrrr"] })] } },
      { up: 2, chords: CA, band: { whistle: [10, A], fiddle: [8, under(3, { least: 2 })], trumpet: [6, answer(69, 81, { least: 6, most: 3 })], dulcimer: [6, play(SPIRAL)], horn: [6, thread(50, 64)], lute: [7, play(["c/2 u/2 2/2 u/2 c/2 u/2 3/2 u/2"])], strings: [7, pad(57, 76, 4)], bass: [9, bass(["R/2 R/2 O/2 R/2 V/2 V/2 O/2 w/2"])], drum: [5, beat(["k---n---k-k-n---", "h-hhh-hhh-hhh-hh"], { 1: ["z---n---k-k-n---"], 8: ["k---n---k-n-nnnn"] })] } },
      { chords: "Fmaj7 G6 E7sus4 E7", band: { flute: [10, TOP], horn: [6, under(8)], dulcimer: [7, play(SPIRAL)], strings: [7, pad(55, 74, 4)], bass: [8, bass("R/2 R/2 O/2 R/2 V/2 V/2 O/2 w/2")], drum: [5, beat(["k---n---k-k-n---", "h-hhh-hhh-hhh-hh"], { 4: ["k-------r-r-rrrr"] })] } },
    ],
    dark: {
      intro: "Am Gm/Bb Cmaj7 E7sus4,E7", mode: "A B C D E F G",
      parts: [DA, DA, [bend(B, M, [1, 2, 3, 5, 6]), "Fmaj7 Gm Em7b5 Am7 | Dm7 Gm Cmaj7,Fmaj7 Bm7b5,E7"], DA, [TOP, "Fmaj7 G6 E7sus4 E7"]],
      step: ["R/2' -/6 R/2' -/6", "R/2' -/6 V/2' -/6"], creep: ["R/2' -/2 V/2' -/2 R/2' -/2 w/2' -/2"], heart: "K--K----K-------",
      colour: ["dulcimer", 5, play(["-/8 2/1 3/1 4/1 5/1 4/4", "-/16"])],
    },
    few: [
      { intro: true, chords: "Amadd9 G/B Cmaj7 E7sus4,E7", band: { dulcimer: [8, play(SPIRAL)] } },
      { chords: CA, band: { ocarina: [10, A], dulcimer: [7, play(SPIRAL)], bass: [8, bass(["R/12 w/4", "R/8 V/4 w/4"])] } },
      { chords: CA, band: { fiddle: [10, A], flute: [7, under(4, { least: 2 })], pizz: [7, play(TICK)], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [4, beat("k---t---k---t---", { 8: "k---t---k-t-t-t-" })] } },
      { chords: CB, band: { trumpet: [10, B], ocarina: [7, answer(74, 88, { least: 6 })], strings: [7, pad(55, 74)], bass: [9, bass(["R/4 R/4 V/4 w/4"])], drum: [4, beat("k---n---k-k-n---")] } },
      { up: 2, chords: CA, band: { whistle: [10, A], fiddle: [7, under(3, { least: 2 })], dulcimer: [7, play(SPIRAL)], horn: [6, thread(50, 64)], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [4, beat(["k---n---k-k-n---", "--h---h---h---h-"], { 1: "z---n---k-k-n---" })] } },
      { chords: "Fmaj7 G6 E7sus4 E7", band: { flute: [10, TOP], dulcimer: [7, play(SPIRAL)], strings: [6, pad(55, 72)], bass: [8, bass("R/16")] } },
    ],
  });
};

/* ================ fights ================ */

/* ---------- on the road, in E, with one lurch upwards ---------- */

const fight = () => {
  const A = `e5/3 e/3 b/4 g/2 a/4 | g/3 f#/3 e/6 -/4 | e/3 e/3 c6/4 b5/2 g/4 | a/3 g/3 f#/6 -/4
    | e/3 e/3 b/4 g/2 a/4 | d6/3 b5/3 g/4 a/2 b/4 | c6/3 a5/3 e/2 g/4 e/4 | f#/3 a/3 d#/6 -/4`;
  const B = `g5/6 e/2 c6/4 b5/4 | a/6 f#/2 d/4 f#/4 | b/6 a/2 f#/4 d/4 | e/4 g/2 b/6 -/4
    | c6/6 b5/2 a/4 e/4 | d6/6 c/2 a5/4 f#/4 | c6/4 a5/2 f/4 e/2 f/4 | f#/8 d#/4 f#/4`;
  const CA = "Em Em9 Cmaj7 D | Em G/B Am7,C B7";
  const CB = "Cmaj7 D Bm7 Em7 | Am7 D7 Fmaj7 B7sus4,B7";
  const DRIVE = ["R/2 R/2 O/2 R/2 R/2 O/2 V/2 w/2", "R/2 R/1 R/1 O/2 R/2 R/2 O/2 V/2 w/2"];
  const CHUG = ["c/2' u/1 u/1 c/2' u/2 u/2 c/2' u/1 u/1 u/2", "c/2' u/1 u/1 c/2' u/2 u/2 c/2' u/2 c/2'"];
  const STAB = "c/3' c/3' -/4 c/2' -/4";
  const KIT = ["k--kn---k-k-n--k", "h-hhh-hhh-hhh-hh"];
  const FEW_DRIVE = ["R/2 R/2 O/2 R/2 R/2 O/2 V/2 w/2"];
  const FEW_CHUG = ["c/2' u/2 c/2' u/2 u/2 c/2' u/2 u/2", "c/2' u/2 c/2' u/2 u/2 c/2' u/2 c/2'"];
  const FEW_KIT = "k---n---k-k-n---";
  return song({
    name: "Cards on the Table", where: "Fights on the road", by: "New", tempo: 152, bar: 16, mode: "E F# G A B C D", start: 1, least: 1,
    full: [
      { intro: true, chords: "Em C,B7", band: { trumpet: [9, "e5/2' e/2' g/2' e/2' b/4 a/2 g/2 | c6/4 b5/4 d#/2 f#/2 a/2 b/2"], strings: [8, play("c/2' -/2 c/2' -/2 c/2' -/2 c/2' -/2")], bass: [9, bass("R/2 R/2 R/2 R/2 R/2 R/2 V/2 w/2")], drum: [6, beat(["z---n---n-n-nnnn"], { 2: ["k-n-k-n-rrrrrrrr"] })] } },
      { chords: CA, band: { fiddle: [11, A], chip: [6, same(0)], lute: [8, play(CHUG)], strings: [6, play(STAB, {}, { lo: 57, hi: 74, n: 3 })], cello: [6, thread(48, 60)], bass: [9, bass(DRIVE)], drum: [6, beat(KIT, { 4: ["k--kn---k-n-nnnn"], 8: ["k-n-k-n-q-q-QQQQ"] })] } },
      { chords: CA, band: { trumpet: [11, A], flute: [7, under(-3, { least: 2 })], ocarina: [7, answer(76, 88, { least: 5 })], lute: [8, play(CHUG)], cittern: [6, play(["4/1 5/1 6/1 5/1 4/1 5/1 6/1 7/1 6/1 5/1 4/1 5/1 6/1 5/1 4/1 3/1"])], horn: [6, pad(50, 65)], bass: [9, bass(DRIVE)], drum: [6, beat(KIT, { 1: ["z--kn---k-k-n--k", "--hhh-hhh-hhh-hh"], 4: ["k--kn---k-n-nnnn"], 8: ["k-n-n-n-rrrrrrrr"] })] } },
      { chords: CB, band: { flute: [11, B], fiddle: [8, under(4, { least: 2 })], trumpet: [7, answer(67, 80, { least: 5 })], strings: [7, pad(57, 76, 4)], lute: [7, play(CHUG)], horn: [6, thread(50, 64)], bass: [9, bass(["R/2 R/2 O/2 R/2 V/2 V/2 O/2 w/2"])], drum: [6, beat(["k---n-k-k-k-n---", "h-hhh-hhh-hhh-hh"], { 4: ["k---n---q-q-Q-Q-"], 8: ["k-k-n-n-rrrrrrrr"] })] } },
      { up: 1, chords: CA.replace("B7", "Cdim7"), band: { trumpet: [11, A], fiddle: [8, under(3, { least: 2 })], whistle: [7, same(12)], lute: [8, play(CHUG)], strings: [7, play(STAB, {}, { lo: 57, hi: 76, n: 4 })], choir: [5, pad(55, 72)], horn: [6, thread(50, 64)], bass: [9, bass(DRIVE)], drum: [6, beat(KIT, { 1: ["z--kn---k-k-n--k", "--hhh-hhh-hhh-hh"], 5: ["z--kn---k-k-n--k", "--hhh-hhh-hhh-hh"], 8: ["k-n-n-n-q-q-QQQQ"] })] } },
      { chords: "Em D Cmaj7 B7sus4,B7", band: { marimba: [13, "e5/2 g/2 b/2 g/2 e/2 g/2 b/4 | d/2 f#/2 a/2 f#/2 d/2 f#/2 a/4 | c/2 e/2 g/2 e/2 c/2 e/2 b/4 | b4/2 e5/2 f#/2 e/2 d#/8"], lute: [7, play(CHUG)], pizz: [6, play("-/2 u/2' -/2 u/2' -/2 u/2' -/2 u/2'")], bass: [9, bass(DRIVE)], drum: [5, beat(["k---x---k-k-x---", "--h-h-h---h-h-hh"], { 4: ["k-k-n-n-rrrrrrrr"] })] } },
    ],
    few: [
      { intro: true, chords: "Em C,B7", band: { trumpet: [9, "e5/2' e/2' g/2' e/2' b/4 a/2 g/2 | c6/4 b5/4 d#/2 f#/2 a/2 b/2"], bass: [9, bass("R/2 R/2 R/2 R/2 R/2 R/2 V/2 w/2")], drum: [5, beat("z---n---k---n---", { 2: "k---n---r-r-rrrr" })] } },
      { chords: CA, band: { fiddle: [11, A], lute: [8, play(FEW_CHUG, {}, { n: 3 })], bass: [9, bass(FEW_DRIVE)], drum: [5, beat(FEW_KIT, { 8: "k---n---q-q-Q-Q-" })] } },
      { chords: CA, band: { trumpet: [11, A], flute: [7, under(-3, { least: 2 })], lute: [8, play(FEW_CHUG, {}, { n: 3 })], bass: [9, bass(FEW_DRIVE)], drum: [5, beat(FEW_KIT, { 1: "z---n---k-k-n---", 8: "k---n---r-r-rrrr" })] } },
      { chords: CB, band: { flute: [11, B], fiddle: [7, answer(67, 80, { least: 5 })], strings: [7, pad(57, 74)], bass: [9, bass(["R/4 R/4 V/4 O/2 w/2"])], drum: [5, beat("k---n---k---n---", { 8: "k-n-k-n-rrrrrrrr" })] } },
      { up: 1, chords: CA.replace("B7", "Cdim7"), band: { trumpet: [11, A], fiddle: [8, under(3, { least: 2 })], lute: [8, play(FEW_CHUG, {}, { n: 3 })], horn: [6, thread(50, 64)], bass: [9, bass(FEW_DRIVE)], drum: [5, beat([FEW_KIT, "--h---h---h---h-"], { 1: "z---n---k-k-n---", 8: "k-n-n-n-q-q-Q-Q-" })] } },
      { chords: "Em D Cmaj7 B7sus4,B7", band: { marimba: [13, "e5/2 g/2 b/2 g/2 e/2 g/2 b/4 | d/2 f#/2 a/2 f#/2 d/2 f#/2 a/4 | c/2 e/2 g/2 e/2 c/2 e/2 b/4 | b4/2 e5/2 f#/2 e/2 d#/8"], bass: [9, bass(FEW_DRIVE)], drum: [4, beat("k---x---k-k-x---", { 4: "k-k-n-n-r-r-rrrr" })] } },
    ],
  });
};

/* ---------- in the castle: a saltarello, the hopping dance, in D ---------- */

const duel = () => {
  const A = `d5/2 e/2 f/2 a/4 f/2 | g/4 e/2 c/4 e/2 | f/2 e/2 d/2 bb4/4 d5/2 | e/6 c#/4 -/2
    | d/2 e/2 f/2 a/4 c6/2 | d/6 bb5/4 a/2 | bb/2 a/2 g/2 e/4 c#/2 | d/8 -/4`;
  const B = `f5/4 d/2 bb/4 a/2 | g/4 e/2 c6/4 bb5/2 | a/4 f/2 d/4 f/2 | a/10 -/2 | bb/6 g/6 | bb/4 a/2 g/4 e/2 | a/4 g/2 e/4 c#/2 | e/10 -/2`;
  const TURN = "f5/6 d/6 | g/6 e/6 | a/4 bb/2 a/4 g/2 | a/4 g/2 e/4 c#/2";
  const CA = "Dm C6/E Bbmaj7 A7sus4,A7 | Dm7 Bb Gm7,A7 Dmadd9";
  const CB = "Bbmaj7 C7 Dm7 Dm7/C | Gm7/Bb Em7b5 A7sus4,A7 A7b9";
  const HOP = ["c/2' u/1 u/1 u/2 c/2' u/2 u/2", "c/2' u/2 u/2 c/2' u/1 u/1 u/2"];
  const LEAP = ["R/4 O/2 V/4 w/2", "R/2 R/2 O/2 V/4 w/2"];
  const KIT = ["k---n-k-k-n-", "h-h-h-h-h-h-"];
  const FEW_LEAP = ["R/4 O/2 V/4 w/2"];
  const FEW_KIT = "k---n---k-n-";
  return song({
    name: "Steel on Stone", where: "Fights in the castle", by: "New", tempo: 160, bar: 12, beat: 6, mode: "D E F G A Bb C", start: 1, least: 1,
    full: [
      { intro: true, chords: "Dm Dm Bbmaj7 A7", band: { strings: [8, play("c/2' -/2 c/2' c/2' -/2 c/2'")], horn: [8, "d4/6 a/6 | d5/12 | f/6 d/6 | e/6 c#/6"], bass: [9, bass("R/4 R/2 V/4 w/2")], drum: [6, beat(["z---n-k-k-n-"], { 2: KIT, 3: KIT, 4: ["k-n-n-rrrrrr"] })] } },
      { chords: CA, band: { shawm: [10, A], lute: [8, play(HOP)], squeeze: [6, play("-/4 c/2' -/4 c/2'")], cello: [6, thread(48, 60)], bass: [9, bass(LEAP)], drum: [5, beat(KIT, { 4: ["k---n-k-n-nn"], 8: ["k-n-n-qqqQQQ"] })] } },
      { chords: CA, band: { fiddle: [11, A], whistle: [7, same(12)], horn: [6, under(8, { least: 4 })], lute: [8, play(HOP)], cittern: [6, play(["4/1 5/1 6/1 5/1 4/1 5/1 6/1 7/1 6/1 5/1 4/1 5/1"])], strings: [6, pad(57, 74)], bass: [9, bass(LEAP)], drum: [6, beat(["k---n-k-k-n-", "hhh-hhhhh-hh"], { 1: ["z---n-k-k-n-", "--h-hhhhh-hh"], 4: ["k---n-k-n-nn"], 8: ["k-n-n-rrrrrr"] })] } },
      { chords: CB, band: { flute: [11, B], ocarina: [8, under(3, { least: 2 })], trumpet: [7, answer(67, 80, { least: 5 })], horn: [6, pad(50, 65)], strings: [7, pad(57, 76, 4)], dulcimer: [6, play(["0/2 2/2 4/2 5/2 4/2 2/2", "0/2 3/2 5/2 6/2 5/2 3/2"])], lute: [7, play(HOP)], bass: [9, bass(["R/2 R/2 O/2 V/2 R/2 w/2"])], drum: [6, beat(["k---n---k-n-", "h-hhh-h-hhh-"], { 4: ["k-n-k-n-qqQQ"], 8: ["k-n-n-rrrrrr"] })] } },
      { up: 2, chords: CA, band: { trumpet: [11, A], fiddle: [8, under(3, { least: 2 })], whistle: [7, same(12)], lute: [8, play(HOP)], strings: [7, play("c/2' -/2 c/2' c/2' -/2 c/2'", {}, { lo: 57, hi: 76, n: 4 })], horn: [6, thread(50, 64)], choir: [5, pad(55, 72)], bass: [9, bass(["R/2 R/2 O/2 V/2 R/2 w/2"])], drum: [6, beat(["k---n-k-k-n-", "hhh-hhhhh-hh"], { 1: ["z---n-k-k-n-"], 5: ["z---n-k-k-n-"], 8: ["k---n-n-n-nn"] })] } },
      { chords: "Bbmaj7 C7 A7sus4 A7", band: { shawm: [10, TURN], marimba: [7, play(["4/2 5/2 6/2 5/2 6/2 7/2"])], lute: [8, play(HOP)], strings: [6, pad(55, 74)], bass: [9, bass(LEAP)], drum: [6, beat(["k---x-k-k-x-", "h-h-h-h-h-h-"], { 4: ["k-n-n-rrrrrr"] })] } },
    ],
    few: [
      { intro: true, chords: "Dm Dm Bbmaj7 A7", band: { horn: [8, "d4/6 a/6 | d5/12 | f/6 d/6 | e/6 c#/6"], bass: [9, bass("R/4 R/2 V/4 w/2")], drum: [5, beat(FEW_KIT, { 1: "z---n---k-n-" })] } },
      { chords: CA, band: { shawm: [10, A], lute: [8, play(HOP, {}, { n: 3 })], bass: [9, bass(FEW_LEAP)], drum: [4, beat(FEW_KIT, { 8: "k---n---q-Q-" })] } },
      { chords: CA, band: { fiddle: [11, A], horn: [6, under(8, { least: 4 })], lute: [8, play(HOP, {}, { n: 3 })], bass: [9, bass(FEW_LEAP)], drum: [5, beat([FEW_KIT, "--h-----h---"], { 1: "z---n---k-n-", 8: "k---n-rrrrrr" })] } },
      { chords: CB, band: { flute: [11, B], ocarina: [7, under(3, { least: 2 })], strings: [7, pad(57, 74)], bass: [9, bass(["R/6 V/4 w/2"])], drum: [4, beat("k-----n-----", { 8: "k-n-n-rrrrrr" })] } },
      { up: 2, chords: CA, band: { trumpet: [11, A], fiddle: [8, under(3, { least: 2 })], lute: [8, play(HOP, {}, { n: 3 })], strings: [6, pad(55, 72)], bass: [9, bass(FEW_LEAP)], drum: [5, beat([FEW_KIT, "--h-----h---"], { 1: "z---n---k-n-", 8: "k---n-n-n---" })] } },
      { chords: "Bbmaj7 C7 A7sus4 A7", band: { shawm: [10, TURN], marimba: [7, play(["4/2 5/2 6/2 5/2 6/2 7/2"])], bass: [9, bass(FEW_LEAP)], drum: [4, beat("k---x---k-x-", { 4: "k-n-n-rrrrrr" })] } },
    ],
  });
};

/* ---------- a boss: a bell, a choir, and a chord that shouldn't be there ---------- */

const boss = () => {
  const A = `d5/6 e/2 f/4 a/4 | bb/6 f/2 db/8 | d/6 e/2 f/4 a/4 | db6/6 bb5/2 a/4 g/4
    | bb/6 a/2 g/4 e/4 | g/6 f/2 eb/4 db/4 | f/6 e/2 d/4 f/4 | e/8 c#/4 -/4`;
  const B = `f5/2 e/2 f/2 a/4 f/2 d/4 | e/2 d/2 e/2 g/4 e/2 c#/4 | f/2 e/2 f/2 a/4 f/2 c/4 | f/2 e/2 d/2 a/10
    | d/2 f/2 bb/2 d6/4 bb5/2 a/4 | a/4 c#6/2 e/4 c#/2 a5/4 | d6/4 bb5/2 g/4 a/2 bb/4 | a/6 g/2 c#/6 -/2`;
  const TURN = "bb5/8 a/4 g/4 | bb/8 g/4 eb/4 | a/8 g/4 e/4 | c#/12 -/4";
  const CA = "Dm9 Bbm Dm9 Bbm,A7 | Gm6 Eb7 Dm/A A7b9";
  const CB = "Dm C#dim7 F/C Bm7b5 | Bbmaj7 A7 Gm7 A7sus4,A7";
  const GRIND = ["0/1 0/1 1/1 2/1 0/1 0/1 3/1 2/1 0/1 0/1 1/1 2/1 4/1 3/1 2/1 1/1"];
  const DOOM = ["R/2 R/2 R/2 O/2 R/2 R/2 V/2 w/2", "R/2 R/2 R/2 V/2 O/2 R/2 V/2 w/2"];
  const KIT = ["b---n---b-b-n---", "h-h-h-h-h-h-h-h-"];
  const FEW_DOOM = ["R/4 R/2 O/2 R/4 V/2 w/2"];
  const FEW_KIT = "b---n---b---n---";
  return song({
    name: "The Big Door", where: "Bosses", by: "New", tempo: 144, bar: 16, mode: "D E F G A Bb C", hall: 1.35, start: 1, least: 1,
    full: [
      { intro: true, chords: "Dm Dm Ebmaj7 A7b9", band: { tower: [9, "d4/16 | d/8 ab/8 | g/8 eb/8 | c#/16"], cello: [8, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], ghosts: [6, pad(57, 76)], kettle: [7, bass("R/6 R/2 R/8", { 4: "R/2 R/2 R/2 R/2 R/1 R/1 R/1 R/1 R/1 R/1 R/1 R/1" }, { lo: 38, hi: 50 })], drum: [5, beat("b---------------", { 4: "b---q---q-q-QQQQ" })] } },
      { chords: CA, band: { ghosts2: [12, A], horn: [7, under(5, { least: 2 })], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], strings: [6, play("-/4 c/2' -/6 c/2' c/2'", {}, { lo: 57, hi: 74, n: 3 })], bass: [9, bass("R/8 R/4 w/4")], tower: [5, play("2/16", { 2: "-/16", 4: "-/16", 6: "-/16", 8: "-/16" })], drum: [5, beat(["b-------b-b-----", "----s-------s-ss"], { 4: ["b---s---q-q-QQQQ"], 8: ["b---s---rrrrrrrr"] })] } },
      { chords: CA, band: { trumpet: [11, A], fiddle: [8, same(12)], choir: [7, pad(55, 74, 4)], organ: [6, pad(52, 67, 3)], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], flute: [6, answer(76, 88, { least: 8 })], bass: [9, bass(DOOM)], kettle: [5, bass("R/2 -/6 R/2 V/2 -/4", {}, { lo: 38, hi: 50 })], drum: [6, beat(KIT, { 1: ["z---n---b-b-n---"], 4: ["b---n---q-q-QQQQ"], 8: ["b-n-b-n-rrrrrrrr"] })] } },
      { chords: CB, band: { fiddle: [11, B], chip: [6, same(0)], flute: [7, under(-3, { least: 2 })], horn: [7, thread(52, 67)], strings: [7, play("c/2' -/2 c/2' -/2 c/2' -/2 c/2' -/2", {}, { lo: 57, hi: 76, n: 4 })], organ: [5, pad(55, 70)], dulcimer: [6, play(["4/1 3/1 2/1 3/1 4/1 5/1 4/1 3/1 2/1 3/1 4/1 5/1 6/1 5/1 4/1 3/1"])], bass: [9, bass(DOOM)], drum: [6, beat(["b--bn---b-b-n--b", "hhh-hhh-hhh-hhhh"], { 4: ["b---n---q-q-Q-Q-"], 8: ["b-n-b-n-rrrrrrrr"] })] } },
      { up: 1, chords: CA, band: { trumpet: [11, A], horn: [8, under(5, { least: 2 })], whistle: [7, same(12)], choir: [7, pad(55, 76, 4)], strings: [7, play(["4/1 3/1 2/1 3/1 4/1 3/1 2/1 3/1 5/1 3/1 2/1 3/1 5/1 3/1 2/1 3/1"])], organ: [6, pad(52, 67)], bass: [9, bass(DOOM)], kettle: [5, bass("R/2 -/6 R/2 V/2 -/4", {}, { lo: 38, hi: 50 })], tower: [5, play("2/16", { 2: "-/16", 4: "-/16", 6: "-/16", 8: "-/16" })], drum: [6, beat(KIT, { 1: ["z---n---b-b-n---"], 5: ["z---n---b-b-n---"], 8: ["b---n---q-q-QQQQ"] })] } },
      { chords: "Gm Eb7 A7sus4,A7 A7b9", band: { ghosts2: [12, TURN], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], glass: [6, play("-/2 6/2 5/2 4/2 -/2 5/2 6/2 7/2")], bass: [8, bass("R/8 R/4 w/4")], drum: [4, beat(["b-------b-------", "----s-------s-ss"], { 4: ["b---q-q-rrrrrrrr"] })] } },
    ],
    few: [
      { intro: true, chords: "Dm Dm Ebmaj7 A7b9", band: { tower: [9, "d4/16 | d/8 ab/8 | g/8 eb/8 | c#/16"], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], drum: [5, beat("b---------------", { 4: "b-------q-q-QQQQ" })] } },
      { chords: CA, band: { ghosts2: [12, A], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], bass: [9, bass("R/8 R/4 w/4")], drum: [5, beat("b-------b-b-----", { 8: "b-------q-q-QQQQ" })] } },
      { chords: CA, band: { trumpet: [11, A], choir: [7, pad(55, 72)], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], bass: [9, bass(FEW_DOOM)], drum: [5, beat(FEW_KIT, { 1: "z---n---b---n---", 8: "b---n---q-q-QQQQ" })] } },
      { chords: CB, band: { fiddle: [11, B], horn: [7, thread(52, 67)], strings: [7, play("c/2' -/2 c/2' -/2 c/2' -/2 c/2' -/2", {}, { lo: 57, hi: 74, n: 3 })], bass: [9, bass(FEW_DOOM)], drum: [5, beat(FEW_KIT, { 8: "b-n-b-n-rrrrrrrr" })] } },
      { up: 1, chords: CA, band: { trumpet: [11, A], horn: [8, under(5, { least: 2 })], choir: [6, pad(55, 74)], cello: [7, play(GRIND, {}, { lo: 45, hi: 60, n: 3 })], bass: [9, bass(FEW_DOOM)], drum: [5, beat([FEW_KIT, "--h---h---h---h-"], { 1: "z---n---b---n---", 5: "z---n---b---n---", 8: "b---n---q-q-QQQQ" })] } },
      { chords: "Gm Eb7 A7sus4,A7 A7b9", band: { ghosts2: [12, TURN], glass: [6, play("-/2 6/2 5/2 4/2 -/2 5/2 6/2 7/2")], bass: [8, bass("R/16")], drum: [4, beat("b---------------", { 4: "b---q-q-rrrrrrrr" })] } },
    ],
  });
};

/* ---------- Lord Umber: his own tune, and then the one he stole ---------- */

const umber = () => {
  const A = `a5/3 a/3 bb/2 a/4 f/4 | g/3 g/3 a/2 bb/4 g/4 | f/3 f/3 g/2 d/8 | e/6 g/2 c#/8
    | a/3 a/3 bb/2 a/4 d6/4 | c/3 c/3 bb5/2 a/4 f/4 | g/3 a/3 bb/2 a/4 c#/4 | d/12 -/4`;
  const HERS = `f5/6 g/2 a/8 | d6/8 a5/8 | bb/4 a/4 g/8 | f/12 -/4 | f/6 g/2 a/8 | d6/6 c/2 bb5/8 | a/6 g/2 e/4 c#/4 | d/12 -/4`;
  const CA = "Dm Ebmaj7 Bbmaj7 A7sus4,A7 | Dm F/C Gm7,A7 Dm";
  const CH = "Dmadd9 Bbmaj7,F/A Gm7 Dm/F | Dm7 Gm7,Gm7/F Dm/A,A7b9 Dmadd9";
  const CK = "Dm Bb,F/A Gm7,C7 Fadd9 | Dm7,Dm7/C Bbmaj7 Dm/A,A7 Dm";
  const MARCH = ["R/2 R/1 R/1 O/2 R/2 R/2 R/2 V/2 w/2", "R/2 R/2 O/2 R/2 V/2 V/2 O/2 w/2"];
  const CHOP = "c/1' c/1' -/1 c/1' -/2 c/2' c/1' c/1' -/1 c/1' -/2 c/2'";
  const KIT = ["b---n---b-b-n---", "h-hhh-hhh-hhh-hh"];
  const FEW_MARCH = ["R/4 R/2 R/2 V/4 O/2 w/2"];
  const FEW_CHOP = "c/2' -/2 c/2' -/2 c/2' -/2 c/2' -/2";
  const FEW_KIT = "b---n---b-b-n---";
  return song({
    name: "He Swallowed the Lamp", where: "Lord Umber, at the very top", by: "New", tempo: 156, bar: 16, mode: "D E F G A Bb C", hall: 1.3, start: 1, least: 1,
    full: [
      { intro: true, chords: "Dm Ebmaj7 Dm Bbmaj7,A7", band: { organ: [10, "d5/2 c#/2 d/2 f/2 e/2 d/2 c#/2 d/2 | eb/2 d/2 eb/2 g/2 f/2 eb/2 d/2 eb/2 | d/2 c#/2 d/2 f/2 a/2 f/2 e/2 d/2 | bb/2 a/2 g/2 f/2 e/2 d/2 c#/4"], horn: [8, pad(50, 67)], kettle: [7, bass("R/4 R/4 R/4 R/2 R/2", { 4: "R/2 R/2 R/2 R/2 R/1 R/1 R/1 R/1 R/1 R/1 R/1 R/1" }, { lo: 38, hi: 50 })], bass: [8, bass("R/16", { 4: "R/8 R/4 w/4" })], drum: [5, beat("z---------------", { 2: "b---------------", 3: "b---q---b---q---", 4: "b-n-b-n-rrrrrrrr" })] } },
      { chords: CA, band: { horn: [12, low(A)], fiddle: [7, under(-8, { least: 2 })], strings: [7, play(CHOP, {}, { lo: 57, hi: 74, n: 3 })], cello: [7, play("0/1 1/1 2/1 1/1 0/1 1/1 2/1 1/1 0/1 1/1 2/1 1/1 0/1 1/1 2/1 1/1", {}, { lo: 45, hi: 62, n: 3 })], bass: [9, bass(MARCH)], drum: [6, beat(KIT, { 4: ["b---n---b-n-nnnn"], 8: ["b-n-b-n-q-q-QQQQ"] })] } },
      { chords: CA, band: { trumpet: [11, A], flute: [7, same(12)], horn: [7, under(8, { least: 2 })], choir: [6, pad(55, 74, 4)], strings: [7, play(CHOP, {}, { lo: 57, hi: 76, n: 4 })], dulcimer: [6, play(["4/1 3/1 2/1 3/1 5/1 3/1 2/1 3/1 4/1 3/1 2/1 3/1 6/1 5/1 4/1 3/1"])], bass: [9, bass(MARCH)], kettle: [5, bass("R/2 -/6 R/2 V/2 -/4", {}, { lo: 38, hi: 50 })], drum: [6, beat(KIT, { 1: ["z---n---b-b-n---"], 4: ["b---n---b-n-nnnn"], 8: ["b-------z-------"] })] } },
      { chords: CH, band: { ghosts2: [12, HERS], harp: [7, play(["0/2 1/2 2/2 3/2 4/2 5/2 4/2 2/2"])], glass: [6, play("-/6 5/2 -/2 6/2 -/4", { 4: "-/2 7/2 6/2 5/2 -/8" })], strings: [5, pad(55, 72)], cello: [6, thread(46, 60)], tower: [5, play("2/16", { 2: "-/16", 4: "-/16", 6: "-/16", 8: "-/16" })], bass: [6, bass("R/12 w/4")], drum: [3, beat("b-------h-------", { 7: "b---q---q---Q---", 8: "b-n-b-n-rrrrrrrr" })] } },
      { up: 2, chords: CK, band: { fiddle: [11, HERS], trumpet: [8, under(4, { least: 2 })], whistle: [7, same(12)], horn: [7, thread(52, 67)], choir: [7, pad(55, 76, 4)], strings: [6, play(CHOP, {}, { lo: 57, hi: 76, n: 4 })], dulcimer: [6, play(["0/1 2/1 4/1 2/1 5/1 4/1 2/1 4/1 0/1 2/1 4/1 5/1 6/1 5/1 4/1 2/1"])], bass: [9, bass(MARCH)], drum: [6, beat(["b--bn---b-b-n--b", "h-hhh-hhh-hhh-hh"], { 1: ["z---n---b-b-n---"], 5: ["z---n---b-b-n---"], 8: ["b---n---b-n-nnnn"] })] } },
      { chords: "Ebmaj7 Bbmaj7 A7sus4 A7", band: { organ: [11, "g5/2 f/2 eb/2 f/2 g/2 bb/2 g/4 | f/2 eb/2 d/2 eb/2 f/2 a/2 f/4 | e/2 d/2 c#/2 d/2 e/2 g/2 e/4 | a/2 g/2 e/2 g/2 a/8"], horn: [8, pad(50, 67)], cello: [7, play("0/1 1/1 2/1 1/1 0/1 1/1 2/1 1/1 0/1 1/1 2/1 1/1 0/1 1/1 2/1 1/1", {}, { lo: 45, hi: 62, n: 3 })], bass: [9, bass(MARCH)], drum: [6, beat(KIT, { 4: ["b-n-b-n-rrrrrrrr"] })] } },
    ],
    few: [
      { intro: true, chords: "Dm Ebmaj7 Dm Bbmaj7,A7", band: { organ: [10, "d5/2 c#/2 d/2 f/2 e/2 d/2 c#/2 d/2 | eb/2 d/2 eb/2 g/2 f/2 eb/2 d/2 eb/2 | d/2 c#/2 d/2 f/2 a/2 f/2 e/2 d/2 | bb/2 a/2 g/2 f/2 e/2 d/2 c#/4"], bass: [8, bass("R/16", { 4: "R/8 R/4 w/4" })], drum: [5, beat("b---------------", { 3: "b---q---b---q---", 4: "b---n---rrrrrrrr" })] } },
      { chords: CA, band: { horn: [12, low(A)], strings: [7, play(FEW_CHOP, {}, { lo: 57, hi: 74, n: 3 })], bass: [9, bass(FEW_MARCH)], drum: [5, beat(FEW_KIT, { 8: "b-n-b-n-q-q-Q-Q-" })] } },
      { chords: CA, band: { trumpet: [11, A], horn: [7, under(8, { least: 2 })], organ: [5, pad(55, 70)], bass: [9, bass(FEW_MARCH)], drum: [5, beat(FEW_KIT, { 1: "z---n---b-b-n---", 8: "b-------z-------" })] } },
      { chords: CH, band: { ghosts2: [12, HERS], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2 4/2 2/2"])], cello: [6, thread(46, 60)], tower: [5, play("2/16", { 2: "-/16", 4: "-/16", 6: "-/16", 8: "-/16" })] } },
      { up: 2, chords: CK, band: { fiddle: [11, HERS], trumpet: [8, under(4, { least: 2 })], strings: [7, play(FEW_CHOP, {}, { lo: 57, hi: 74, n: 3 })], choir: [6, pad(55, 72)], bass: [9, bass(FEW_MARCH)], drum: [5, beat([FEW_KIT, "--h---h---h---h-"], { 1: "z---n---b-b-n---", 8: "b---n---b-n-n-n-" })] } },
      { chords: "Ebmaj7 Bbmaj7 A7sus4 A7", band: { organ: [11, "g5/2 f/2 eb/2 f/2 g/2 bb/2 g/4 | f/2 eb/2 d/2 eb/2 f/2 a/2 f/4 | e/2 d/2 c#/2 d/2 e/2 g/2 e/4 | a/2 g/2 e/2 g/2 a/8"], horn: [7, pad(50, 65)], bass: [9, bass(FEW_MARCH)], drum: [5, beat(FEW_KIT, { 4: "b-n-b-n-rrrrrrrr" })] } },
    ],
  });
};

/* ================ sitting down, and going home ================ */

/* ---------- a fire: in F, for putting your feet up ---------- */

const camp = () => {
  const A = "c5/8 a4/4 | d5/8 c/4 | g4/4 a/4 bb/4 | a/12 | c5/8 a4/4 | d5/8 f/4 | e/4 d/4 g4/4 | a/12";
  const Z = "c5/8 a4/4 | d5/8 c/4 | g4/4 a/4 bb/4 | a/12 | c5/8 a4/4 | d5/8 f/4 | e/4 d/4 e/4 | f/12";
  const B = "-/4 a5/4 g/4 | f/8 d/4 | -/4 e/4 g/4 | a/12 | -/4 a/4 g/4 | f/8 db/4 | d/4 e/4 f/4 | g/12";
  const CA = "Fmaj7 Bbmaj7 Gm7,Gm7,C7 Fmaj7 | Fmaj7/A Bbmaj7 C7,C7,C7sus4 Dm7,Dm7,Dm7/C";
  const CZ = "Fadd9 Bb6 Gm7,Gm7,C7 F/A | F6 Bb6,Bb6,Bdim7 C7,C7sus4,C7 Fadd9";
  const CB = "F/A Abdim7 C7/G Fmaj7 | Bbmaj7 Bbm6 Dm7,Dm7,G7 C7sus4,C7sus4,C7";
  const EASY = ["0/2 2/2 3/2 4/2 3/2 2/2", "0/2 1/2 3/2 5/2 3/2 1/2", "0/2 2/2 4/2 3/2 5/2 3/2"];
  return song({
    name: "Kettle On", where: "A fire, the peddler, anywhere safe", by: "New", tempo: 84, bar: 12, mode: "F G A Bb C D E", start: 1, calm: true,
    full: [
      { chords: CA, band: { lute2: [13, high(A)], lute: [7, play(EASY)], glass: [4, play("-/8 5/2 6/2", { 4: "4/4 5/4 6/4", 8: "6/4 5/4 4/4" })], pizz: [5, bass("R/4 -/4 w/4")] } },
      { chords: CZ, band: { flute: [10, high(Z)], ocarina: [6, under(4, { least: 4 })], lute: [7, play(EASY)], marimba: [6, play(["-/2 5/2 -/2 4/2 -/2 6/2", "-/2 4/2 -/2 5/2 6/2 -/2"])], strings: [5, pad(55, 72)], cello: [6, thread(48, 60)], bass: [7, bass(["R/8 w/4", "R/4 V/4 w/4"])], drum: [2, beat("K---h---h-h-")] } },
      { chords: CB, band: { fiddle: [10, B], pan: [7, answer(72, 84)], harp: [7, play(["0/2 2/2 4/2 6/2 4/2 2/2"])], lute: [6, play("-/4 c/4 c/4")], squeeze: [5, pad(55, 72, 4)], cello: [6, thread(48, 60)], bass: [7, bass(["R/8 w/4"])], glass: [4, play("5/12", { 4: "4/4 5/4 6/4", 8: "7/4 6/4 5/4" })], drum: [2, beat("K---h---h-h-")] } },
      { chords: CZ, band: { ocarina: [10, Z], fiddle: [6, under(5, { least: 4 })], whistle: [6, answer(76, 88, { least: 12, most: 3 })], lute: [7, play(EASY)], cittern: [5, play("-/2 5/1 6/1 5/2 4/2 5/2 -/2")], strings: [6, pad(55, 74, 4)], horn: [4, thread(50, 62)], bass: [7, bass(["R/4 V/4 w/4"])], drum: [2, beat("K---h---h-h-", { 8: "K-----------" })] } },
    ],
    few: [
      { chords: CA, band: { lute2: [13, high(A)], cello: [7, thread(48, 60)], pizz: [6, bass("R/4 -/4 w/4")] } },
      { chords: CZ, band: { flute: [10, high(Z)], ocarina: [7, under(4, { least: 4 })], lute: [8, play(EASY)], bass: [7, bass(["R/12", "R/8 w/4"])] } },
      { chords: CB, band: { fiddle: [10, B], harp: [8, play(["0/2 2/2 4/2 6/2 4/2 2/2"])], bass: [7, bass(["R/8 w/4"])] } },
      { chords: CZ, band: { ocarina: [10, Z], fiddle: [7, under(5, { least: 4 })], lute: [8, play(EASY)], strings: [5, pad(55, 72)], bass: [7, bass(["R/12", "R/8 w/4"])] } },
    ],
  });
};

/* ---------- the ending: her tune, and the town's, with everybody in ---------- */

const won = () => {
  const B = `g5/6 a/2 b/8 | a/6 g/2 e/8 | g/4 f#/4 e/8 | f#/12 -/4 | b/6 c#6/2 d/8 | c#/6 b5/2 a/8 | b/4 a/4 g/4 e/4 | a/12 -/4`;
  const CB = "Gadd9 A6 Em7 D/F# | Gmaj7,G/B F#m7/A,Bm7 Em7,A7sus4 A7";
  const CK = "Dadd9,D/C# Bm7,F#m7/A Gmaj7,Em7 D/F#,A/E | Dadd9,D7/C G/B,Gm6/Bb D/A,A7sus4 Dadd9";
  const GALLOP = ["c/2 u/1 u/1 u/2 u/2 c/2 u/1 u/1 u/2 u/2", "c/2 u/1 u/1 u/2 l/2 c/2 u/2 u/1 u/1 u/2"];
  const RUN = ["0/2 1/2 2/2 3/2 4/2 5/2 4/2 2/2", "0/2 2/2 3/2 5/2 6/2 5/2 3/2 2/2"];
  const KIT = ["k---n---k-k-n---", "h-hhh-hhh-hhh-hh"];
  const HERS = HER_ROAD.replace("d6/6 c#/2 b5/8", "d6/6 b5/2 g/8");
  const FEW_KIT = "k---n---k-k-n---";
  return song({
    name: "Every Hill", where: "The ending", by: "New", tempo: 120, bar: 16, mode: "D E F# G A B C#", start: 2, least: 1,
    full: [
      { intro: true, chords: "Gmaj7 A6 D/F# A7sus4", band: { harp: [9, play(RUN)], strings: [7, pad(57, 76, 4)], glass: [5, play("-/8 5/2 6/2 7/4")], horn: [6, "b4/8 d5/8 | c#/8 e/8 | d/8 f#/8 | e/16"], drum: [4, beat("o---------------", { 4: "r-r-r-r-rrrrrrrr" })], bass: [7, bass("R/16", { 4: "R/8 V/4 w/4" })] } },
      { chords: HER_ROAD_C, band: { ocarina: [10, HER_ROAD], harp: [8, play(RUN)], fiddle: [7, answer(69, 81)], cello: [6, thread(48, 60)], strings: [6, pad(55, 74)], bass: [7, bass(["R/8 V/4 w/4"])], drum: [3, beat("K---h---K---h---", { 8: "K---t---t-t-tttt" })] } },
      { chords: CK, band: { fiddle: [10, HERS], horn: [8, under(8, { least: 4 })], flute: [7, answer(79, 91)], lute: [8, play(GALLOP)], strings: [6, pad(57, 76, 4)], harp: [6, play(RUN)], bass: [9, bass(["R/4 R/2 R/2 V/4 w/4"])], glass: [4, play("5/8 4/8")], drum: [5, beat(KIT, { 1: ["z---n---k-k-n---"], 8: ["k---n---k-n-nnnn"] })] } },
      { chords: CB, band: { trumpet: [10, B], flute: [7, under(-3, { least: 4 })], ocarina: [7, answer(74, 86, { least: 7 })], horn: [6, pad(50, 65)], strings: [7, pad(57, 76, 4)], lute: [7, play(GALLOP)], cittern: [6, play("-/2 4/1 5/1 6/2 5/2 -/2 5/1 6/1 7/2 5/2")], bass: [9, bass(["R/4 O/2 R/2 V/4 w/4"])], drum: [5, beat(KIT, { 4: ["k---n---q-q-Q-Q-"], 8: ["k-k-n-n-rrrrrrrr"] })] } },
      { chords: TOWN_C, band: { whistle: [10, TOWN], fiddle: [8, under(3)], squeeze: [6, play("-/4 c/2' -/6 c/2' -/2")], lute: [8, play(TOWN_PLUCK)], marimba: [6, play(["-/2 4/2 -/2 5/2 -/4 6/2 5/2", "-/2 5/2 -/2 4/2 -/2 6/2 -/2 5/2"])], horn: [6, thread(50, 64)], strings: [6, pad(55, 74)], bass: [9, bass(["R/4 V/2 R/2 O/4 V/2 w/2"])], drum: [5, beat(["k---c---k-k-c---", "h-hhh-hhh-hhh-hh", "------w-------w-"], { 8: ["k---c---r-rrrrrr"] })] } },
      { up: 2, chords: CK.replace("Gm6/Bb", "Em7"), band: { flute: [11, HER_ROAD], trumpet: [8, under(4, { least: 4 })], ocarina: [7, same(0)], fiddle: [7, answer(74, 86)], horn: [7, thread(52, 67)], choir: [6, pad(55, 76, 4)], strings: [7, pad(57, 78, 4)], lute: [7, play(GALLOP)], harp: [7, play(RUN)], bass: [9, bass(["R/4 R/2 R/2 V/4 w/4"])], glass: [5, play("5/4 4/4 5/4 6/4")], drum: [6, beat(["k---n---k-k-n---", "h-hhh-hhh-hhh-hh", "j-------j-------"], { 1: ["z---n---k-k-n---"], 5: ["z---n---k-k-n---"], 8: ["k---n---n-------"] })] } },
      { chords: "Gmaj7 D/F# Em7 A7sus4,A7", band: { ocarina: [10, "b5/8 a/4 g/4 | f#/8 a/8 | g/6 f#/2 e/4 b4/4 | e5/8 c#/4 -/4"], harp: [8, play(RUN)], strings: [6, pad(55, 74, 4)], cello: [6, thread(48, 60)], bass: [7, bass("R/12 w/4")], glass: [4, play("-/8 5/4 6/4")], drum: [3, beat("K-------h-------", { 4: "K---t---t-t-tttt" })] } },
    ],
    few: [
      { intro: true, chords: "Gmaj7 A6 D/F# A7sus4", band: { harp: [9, play(RUN)], horn: [6, "b4/8 d5/8 | c#/8 e/8 | d/8 f#/8 | e/16"] } },
      { chords: HER_ROAD_C, band: { ocarina: [10, HER_ROAD], harp: [8, play(RUN)], cello: [7, thread(48, 62)] } },
      { chords: CK, band: { fiddle: [10, HERS], flute: [7, answer(79, 91)], lute: [8, play(GALLOP, {}, { n: 3 })], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [4, beat(FEW_KIT)] } },
      { chords: CB, band: { trumpet: [10, B], flute: [7, under(-3, { least: 4 })], strings: [7, pad(57, 74)], bass: [9, bass(["R/8 V/4 w/4"])], drum: [4, beat("k-------n-------", { 8: "k---n---r-r-rrrr" })] } },
      { chords: TOWN_C, band: { whistle: [10, TOWN], fiddle: [7, under(3)], lute: [8, play(TOWN_PLUCK)], bass: [9, bass(["R/6 R/2 V/6 w/2"])], drum: [4, beat(["k---t---k---t---", "--h---h---h---h-"], { 8: "k---t---r-r-rrrr" })] } },
      { up: 2, chords: CK.replace("Gm6/Bb", "Em7"), band: { flute: [11, HER_ROAD], trumpet: [8, under(4, { least: 4 })], lute: [8, play(GALLOP, {}, { n: 3 })], strings: [7, pad(57, 76)], horn: [6, thread(50, 64)], bass: [9, bass(["R/6 R/2 V/4 w/4"])], drum: [5, beat([FEW_KIT, "--h---h---h---h-"], { 1: "z---n---k-k-n---", 5: "z---n---k-k-n---", 8: "k---n-----------" })] } },
      { chords: "Gmaj7 D/F# Em7 A7sus4,A7", band: { ocarina: [10, "b5/8 a/4 g/4 | f#/8 a/8 | g/6 f#/2 e/4 b4/4 | e5/8 c#/4 -/4"], harp: [8, play(RUN)], bass: [7, bass("R/12 w/4")] } },
    ],
  });
};

/* ================ the book ================
   In the order you'd meet them. `fight` names the tune for a fight there;
   the bosses don't have one, because they are one. */

/* ================ the pond man, in Eb ================ */

// Big gentle steps, because he takes them. Everything he's in has it: the
// last stand, him lying down, him going away, and being carried home.
const POND_1 = "g4/12 eb/4 | bb4/12 -/4 | ab4/8 c5/4 bb4/4 | f/12 -/4 | g/12 eb/4 | c5/12 -/4 | bb4/6 ab/2 g/4 f/4 | eb/12 -/4";
const POND_2 = "c5/8 d/4 eb/4 | d/8 bb4/8 | c5/8 ab4/4 c5/4 | bb4/12 -/4 | ab4/8 c5/4 eb/4 | g5/8 d/4 c/4 | bb4/8 ab/4 f/4 | g/8 f/8";
const POND_C1 = "Eb Cm7 Abadd9 Bb | Eb/G Ab Eb/Bb,Eb/Bb,Eb/Bb,Bb7 Eb";
const POND_C2 = "Abmaj7,Bb Gm7 Fm7 Eb/G | Abadd9 Cm7,Gm Ebadd9,Fm7 Eb,Bb7";
const BELL = bass(["R/16", "-/16"], {}, { lo: 48, hi: 59 });

// Five turns on the roof with something the size of a hill.
const pondman = () => {
  const WALK = beat("b-------q-------");
  const ROLL = ["0/2 1/2 2/2 3/2 4/2 3/2 2/2 1/2", "0/2 2/2 3/2 4/2 5/2 4/2 3/2 2/2"];
  return song({
    name: "The Hill Stood Up", where: "The last stand, on the roof", by: "New", tempo: 80, bar: 16, mode: "Eb F G Ab Bb C D", hall: 1.35, start: 1, least: 1,
    full: [
      { intro: true, chords: "Eb Ab/Eb", band: { tower: [6, BELL], choir: [6, pad(55, 72)], bass: [8, bass("R/8 R/8")], drum: [6, WALK] } },
      { chords: POND_C1, band: { horn: [10, POND_1], cello: [7, thread(48, 60)], strings: [6, pad(55, 74)], choir: [5, pad(58, 74)], tower: [4, BELL], bass: [9, bass(["R/8 R/8"])], drum: [6, WALK] } },
      { chords: POND_C2, band: { fiddle: [10, POND_2], horn: [7, thread(50, 63)], harp: [7, play(ROLL)], strings: [7, pad(55, 74, 4)], cello: [6, thread(46, 58)], bass: [9, bass(["R/8 V/4 w/4"])], drum: [5, beat(["b-------q-------", "----h-------h-h-"], { 8: ["b-------r-r-rrrr"] })] } },
      { chords: POND_C1, band: { trumpet: [10, POND_1], fiddle: [7, answer(70, 84)], horn: [7, pad(50, 65)], lute: [7, play(["c/2 u/1 u/1 u/2 u/2 c/2 u/1 u/1 u/2 u/2"])], choir: [6, pad(58, 75, 4)], strings: [7, pad(57, 76, 4)], tower: [4, BELL], bass: [9, bass(["R/4 R/2 R/2 V/4 w/4"])], drum: [6, beat(["b---n---q-q-n---", "--h---h---h---h-"], { 1: ["z---n---q-q-n---"], 8: ["b---n---n-n-nnnn"] })] } },
      { chords: POND_C2, band: { fiddle: [10, POND_2], flute: [7, same(12)], ocarina: [6, answer(75, 87)], horn: [7, thread(50, 63)], harp: [7, play(ROLL)], strings: [7, pad(57, 76, 4)], choir: [6, pad(55, 75, 4)], bass: [9, bass(["R/4 R/2 R/2 V/4 w/4"])], drum: [6, beat(["b---n---q-q-n---", "--h---h---h---h-"], { 1: ["z---n---q-q-n---"], 8: ["b-------o-------"] })] } },
    ],
    few: [
      { intro: true, chords: "Eb Ab/Eb", band: { tower: [6, BELL], choir: [6, pad(55, 72)], drum: [5, WALK] } },
      { chords: POND_C1, band: { horn: [10, POND_1], choir: [6, pad(55, 72)], bass: [9, bass(["R/8 R/8"])], drum: [5, WALK] } },
      { chords: POND_C2, band: { fiddle: [10, POND_2], harp: [8, play(ROLL)], cello: [7, thread(48, 60)], bass: [8, bass(["R/8 V/4 w/4"])], drum: [5, WALK] } },
      { chords: POND_C1, band: { horn: [10, POND_1], flute: [6, answer(75, 87)], strings: [7, pad(55, 72)], tower: [4, BELL], bass: [9, bass(["R/8 R/8"])], drum: [5, WALK] } },
      { chords: POND_C2, band: { fiddle: [10, POND_2], horn: [7, thread(50, 63)], harp: [8, play(ROLL)], strings: [6, pad(55, 72)], bass: [8, bass(["R/8 V/4 w/4"])], drum: [5, WALK] } },
    ],
  });
};

// He goes round once, lies down where he always lay, and it fits.
const rest = () => {
  const HUM = ["0/2 2/2 3/2 4/2 3/2 2/2 3/2 1/2", "0/2 2/2 3/2 5/2 4/2 3/2 2/2 1/2"];
  return song({
    name: "It Fits", where: "He lies down round the tower", by: "New", tempo: 66, bar: 16, mode: "Eb F G Ab Bb C D", hall: 1.4, start: 0, calm: true,
    full: [
      { chords: POND_C1, band: { piano: [10, POND_1], harp: [6, play(HUM)], strings: [6, pad(55, 72)], cello: [6, thread(48, 60)], bass: [6, bass(["R/16"])], glass: [4, play("-/16", { 4: "-/8 5/4 6/4", 8: "5/4 6/4 7/8" })] } },
      { chords: POND_C2, band: { ocarina: [10, POND_2], piano2: [7, play(HUM)], strings: [6, pad(55, 74, 4)], choir: [5, pad(55, 72)], cello: [6, thread(48, 60)], bass: [7, bass(["R/12 w/4"])] } },
      { chords: POND_C1, band: { flute: [10, high(POND_1)], horn: [6, same(0)], piano2: [7, play(HUM)], strings: [6, pad(55, 74, 4)], choir: [5, pad(55, 72)], bass: [7, bass(["R/12 w/4", "R/16"])], glass: [4, play("-/8 5/4 6/4")] } },
    ],
    few: [
      { chords: POND_C1, band: { piano: [10, POND_1], piano2: [6, play(["0/4 2/4 3/4 2/4"])], cello: [6, thread(48, 60)] } },
      { chords: POND_C2, band: { ocarina: [10, POND_2], piano2: [7, play(HUM)], strings: [6, pad(55, 72)] } },
      { chords: POND_C1, band: { flute: [10, high(POND_1)], piano2: [7, play(HUM)], strings: [6, pad(55, 72)], bass: [6, bass(["R/16"])] } },
    ],
  });
};

// You drove him off. The bell goes back down the road, and that's all of
// it: this one stops.
const gone = () => {
  const THIN = "g4/12 eb/4 | bb4/12 -/4 | ab4/8 c5/8 | f4/12 -/4 | g/12 eb/4 | c5/12 -/4 | -/16 | -/16";
  const few = [
    { chords: POND_C1, band: { ocarina: [10, POND_1], harp: [7, play(["0/4 2/4 3/4 4/4"])], strings: [6, pad(55, 72)], cello: [6, thread(48, 60)] } },
    { chords: "Eb Cm7 Abadd9 Bb | Eb/G Abmaj7 Fm7 Bb7sus4", band: { piano: [7, THIN], ghosts: [5, pad(55, 72, 2)], tower: [4, BELL] } },
    { chords: "Cm Abmaj7 Fm7 Eb", band: { piano: [5, "g4/12 eb/4 | bb4/16 | -/16 | -/16"], ghosts: [3, pad(55, 70, 2)], tower: [3, BELL] } },
  ];
  return song({ name: "One Hill Fewer", where: "You drove him off", by: "New", tempo: 69, bar: 16, mode: "Eb F G Ab Bb C D", hall: 1.5, start: 1, least: 1, calm: true, once: true, full: few, few });
};

// The blue cave. Water, mostly.
const cave = () => {
  const A = "-/8 e6/8 | -/16 | -/4 b5/12 | -/16 | -/8 d6/8 | -/16 | a5/4 b/4 e/8 | -/16";
  const B = "-/8 c6/8 | b5/16 | -/8 a5/4 g/4 | e/16 | -/8 a5/8 | c6/8 b5/8 | -/8 a5/4 f/4 | e/12 -/4";
  const CA = "Amadd9 Amadd9 Em7 Em7 Fmaj7 Fmaj7 Amadd9 Amadd9";
  const CB = "Fmaj7 Em7 Am7 Em7 Fmaj7 Am7/E Dm7 Em7";
  const DRIP = ["-/6 4/2 -/8", "-/16", "-/10 6/2 -/4", "-/2 5/2 -/12"];
  const M = { b: "bb" };
  return song({
    name: "Blue", where: "The cave, before the torch", by: "New", tempo: 66, bar: 16, mode: "A B C D E F G", hall: 1.6, soft: -9, fight: "fight", calm: true,
    full: [
      { chords: CA, band: { glass: [10, A], ghosts: [6, pad(55, 70, 2)], harp: [5, play(DRIP)], cello: [5, thread(45, 57)] } },
      { chords: CB, band: { glass: [10, B], ghosts: [6, pad(55, 70, 3)], marimba: [5, play(DRIP)], cello: [6, thread(45, 57)], harp: [5, play(["0/4 2/4 3/4 4/4", "-/16"])] } },
    ],
    dark: { parts: [[bend(A, M), "Amadd9 Am Gm7 Gm7 Bbmaj7 Bbmaj7 Am Am"], [bend(B, M), "Fmaj7 Gm Am7 C7 Fmaj7 Am7/E Dm Dm"]], mode: "A Bb C D E F G",
      step: ["R/2' -/14"], creep: ["R/2' -/6 R/2' -/6"], heart: "K--K------------", colour: ["marimba", 4, play(DRIP)] },
    few: [
      { chords: CA, band: { glass: [10, A], ghosts: [6, pad(55, 70, 2)], marimba: [5, play(DRIP)] } },
      { chords: CB, band: { glass: [10, B], ghosts: [6, pad(55, 70, 2)], marimba: [5, play(DRIP)], cello: [6, thread(45, 57)] } },
    ],
  });
};

/* ================ short ones, played over the top ================ */

// You found a torch. It's on fire. That's the good part.
const torch = () => jingle({
  name: "It's on Fire", where: "The torch", by: "New", tempo: 116, bar: 16, mode: "D E F# G A B C#", hall: 1.3,
  form: [{ chords: "Gmaj7,A6 D/F#,G6 Em7,A7 D D", band: {
    trumpet: [10, "d5/2 d/2 g/4 a/6 e/2 | f#/4 a/4 b/4 a/4 | g/4 f#/2 e/2 a/4 c#6/4 | d/16 | -/16"], horn: [7, pad(55, 69)], strings: [7, pad(57, 76, 4)], fiddle: [6, under(4)],
    harp: [8, play(["0/1 1/1 2/1 3/1 4/1 5/1 6/1 7/1 0/1 1/1 2/1 3/1 4/1 5/1 6/1 7/1", "0/2 2/2 4/2 6/2 0/2 2/2 4/2 6/2"], { 5: "-/16" })], glass: [5, play("-/16", { 4: "4/2 5/2 6/2 7/2 -/8" })],
    bass: [8, bass(["R/8 R/8"], { 4: "R/16", 5: "-/16" })], drum: [6, beat("r-r-r-r-r-r-rrrr", { 2: "b---n---b---n---", 3: "b---n---n-n-nnnn", 4: "z---------------", 5: "----------------" })],
  } }],
});

// Something in a chest.
const find = () => jingle({
  name: "Ooh", where: "A chest", by: "New", tempo: 132, bar: 16, mode: "G A B C D E F#",
  form: [{ chords: "Cmaj7,D G", band: { ocarina: [10, "e5/2 g/2 a/2 b/2 d6/4 a5/4 | b/10 -/6"], harp: [8, play(["0/2 1/2 2/2 3/2 0/2 2/2 3/2 5/2", "0/1 2/1 4/1 5/1 6/1 7/1 -/10"])], glass: [6, play("-/16", { 2: "5/4 6/4 -/8" })], pizz: [7, bass(["R/8 R/8", "R/4 -/12"])] } }],
});

// A town's lamp, lit. Hers, the first two bars of it.
const lamp = () => jingle({
  name: "Somebody's Up", where: "A town's lamp", by: "New", tempo: 88, bar: 12, mode: "G A B C D E F#", hall: 1.3,
  form: [{ chords: "Cadd9 D6 Gadd9 G", band: { ocarina: [10, "b4/6 c5/2 d/4 | f#/6 e/2 d/4 | g/12 | -/12"], harp: [8, play(["0/2 1/2 2/2 3/2 4/2 5/2"], { 4: "-/12" })], choir: [6, pad(55, 72)], strings: [6, pad(55, 74)], glass: [5, play("-/12", { 3: "5/4 6/4 7/4" })], bass: [7, bass(["R/12"])] } }],
});

// That's that dealt with.
const cheer = () => jingle({
  name: "That's That", where: "A fight won", by: "New", tempo: 144, bar: 16, mode: "G A B C D E F#",
  form: [{ chords: "C,D G,C G", band: { trumpet: [10, "e5/4 g/4 f#/2' d/2' a/4 | b/6 g/2 c6/4 a5/4 | b/4 g/8 -/4"], fiddle: [7, under(3)], lute: [8, play(["c/2 u/1 u/1 u/2 u/2 c/2 u/1 u/1 u/2 u/2"], { 3: "c/8 -/8" })], horn: [6, pad(52, 67)], bass: [8, bass(["R/4 R/4 V/4 w/4"], { 3: "R/8 -/8" })], drum: [6, beat(["k---n---k-k-n---", "--h---h---h---h-"], { 3: ["z---k-----------"] })] } }],
});

// Something picks you up, very carefully.
const carried = () => jingle({
  name: "Very Carefully", where: "Carried home", by: "New", tempo: 66, bar: 16, mode: "Eb F G Ab Bb C D", hall: 1.5,
  form: [{ chords: "Eb Cm7 Abadd9 Ebadd9", band: { piano: [10, "g4/12 eb/4 | bb4/16 | ab4/8 c5/4 bb4/4 | g/16"], strings: [6, pad(55, 72)], cello: [7, thread(48, 60)], bass: [6, bass(["R/16"])], tower: [4, BELL] } }],
});

export const TUNES = shelf({ title, story, kingdom, town, seaside, desert, forest, field, meadow, fight, grounds, halls, cellars, tower, duel, boss, umber, camp, roof, won, cave, pondman, rest, gone });

// These don't go round. They play once, over whatever's on.
export const JINGLES = shelf({ torch, find, lamp, cheer, carried });

export const TUNE_IDS = Object.keys(TUNES);
