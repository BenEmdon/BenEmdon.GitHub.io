/*
  Two places, three more tunes for each, to choose from. Three people wrote
  them without seeing each other's, or the ones in tunes.js. Once there's a
  choice, the ones that stay move into tunes.js and this goes.

  None of them has anything written for monsters yet.
*/

import { calm, song, play, bass, held, pitch } from "./score.js?v=k3";

const a = () => {
  // One idea runs through both tunes: a step down and then a fourth down
  // (d c g). At home it falls and settles. On the road it's turned back to
  // front, a fourth up and then a step (a d e), and it sets off.

  // One harp, two hands: the left has a single low note, the right rolls the
  // chord over it, and everything rings until the chord changes.
  const harp = (bars, lo = 55, hi = 69, own = {}) => (room) => {
    const left = held(bass("R/12", {}, { lo: 41, hi: 53 }))(room);
    const right = held(play(bars, own, { lo, hi, n: 4 }))(room);
    return { steps: room.steps, notes: [...left.notes.map((n) => ({ ...n, by: 1.1 })), ...right.notes].sort((a, b) => a.step - b.step) };
  };
  const LAP = harp(["-/2 0/2 1/2 2/2 3/2 2/2", "-/2 0/2 2/2 1/2 3/2 1/2"]);
  const FEWER = ["-/4 0+1/4 2/4", "-/4 0+1/4 3/4"]; // half as busy
  const SWAY = harp(FEWER);
  const ABOVE = harp(FEWER, 62, 77, { 6: "-/2 0/2 1/2 2/2 3/2 2/2" }); // out of the cello's way, and the one odd chord gets rolled out in full

  const home = song({
    name: "Nobody's Up Yet", where: "In three. Ocarina over a harp, and a cello at the end", by: "New", tempo: 76, bar: 12, mode: "C D E F G A B", hall: 1.25, calm: true, settled: true,
    simple: [
      { intro: true, chords: "C Fadd9 C G7sus4", band: { harp: [8, LAP] } },
      // The idea, the idea a step higher, then it squeezes into one bar. Asks, then answers.
      { chords: "Cadd9 G/B Am7 Am7/G | Fmaj7 C/E Dm7 G7sus4 | Cadd9 G/B Am7 Am7/G | Fmaj7 C/E G7 C", band: {
        ocarina: [10, "d5/4 c/8 | g4/8 a/4 | e5/4 d/8 | a4/8 c5/4 | f5/4 e/4 c/4 | g/8 e/4 | f/6 e/2 c/4 | d/8 -/4 | d5/4 c/8 | g4/8 a/4 | e5/4 d/8 | a4/8 c5/4 | f5/4 e/4 c/4 | g/8 e/4 | d/8 b4/4 | c5/12"], harp: [7, LAP] } },
      // The idea back to front, climbing.
      { chords: "Fmaj7 G/F Em7 Am7 | Dm7 C/E Fmaj7 G7sus4", band: {
        viola: [10, "a4/4 d5/4 e/4 | d/8 g4/4 | b4/4 e5/4 f/4 | e/8 a4/4 | c5/4 d/4 f/4 | g/8 e/4 | f/4 e/4 a4/4 | d5/12"], harp: [7, SWAY] } },
      // Again, and this time it gets to the top.
      { chords: "Fmaj7 G/F Em7 Am7 | Dm7 F Am7 G7sus4", band: {
        ocarina: [10, "a4/4 d5/4 e/4 | d/8 g4/4 | b4/4 e5/4 f/4 | e/12 | d/4 f/4 g/4 | a/8 g/4 | e/8 c/4 | d/8 -/4"], harp: [7, LAP] } },
      // Home. The falls that never landed (2 1, 3 2) land at last, and it breathes.
      { chords: "Cadd9 G/B Am7 Am7/G | Fmaj7 Fm6 C/G,G7 C | Fadd9 C/E Dm7 G7sus4", band: {
        cello: [10, "d4/4 c/8 | g3/12 | e4/4 d/8 | a3/12 | f4/4 e/4 c/4 | d/8 c/4 | e/8 d/4 | c/12 | a3/12 | g/12 | -/12 | -/12"], harp: [7, ABOVE] } },
    ],
  });

  const SET_OFF = "a4/4 d5/4 e/8 | a/6 f#/2 e/4 d/4 | b4/4 d5/4 e/8 | g/6 f#/2 d/8 | b/6 a/2 f#/4 e/4 | a/6 g/2 e/8";
  const REMEMBER = "e5/8 d/8 | a4/12 b/4 | f#5/8 e/8 | b4/16";
  const road = calm({
    name: "Mind the Puddles", where: "Flute over guitar. Home's idea, back to front", by: "New", tempo: 104, bar: 16, mode: "D E F# G A B C#", hall: 1.15,
    intro: { chords: "Dadd9 Dadd9/F# G6 A7sus4" },
    roll: ["guitar", ["0/2 2/2 1/2 3/2 2/2 1/2 3/2 2/2"]],
    step: ["R/8 V/8", "R/8 V/4 w/4"],
    verses: [
      { chords: "Dadd9 Dadd9/F# G6 Em7 | Bm7 A7 Gmaj7 A7sus4", by: "flute", tune: `${SET_OFF} | f#/4 e/4 d/4 b4/4 | e5/12 -/4` },
      { chords: "Dadd9 Dadd9/F# G6 Em7 | Bm7 A7 D/A,A7 D", by: "flute", tune: `${SET_OFF} | f#/4 g/2 f#/2 e/8 | d/12 -/4` },
      // Looking back: home's tune, slower, over new chords.
      { chords: "Em7 D/F# Gmaj7 Bm7 | Gmaj7 D/F# Em7 A7sus4,A7", by: "clarinet", roll: ["0/4 2/2 1/2 3/4 2/2 1/2"], tune: `${REMEMBER} | g5/6 f#/2 d/8 | a/6 g/2 f#/8 | g/4 f#/4 d/8 | e/8 c#/4 -/4` },
      // Then up the hill, a chord at a time, to the top.
      { chords: "Em7 D/F# Gmaj7 Bm7 | Em7 F#m7 G A7sus4", by: "clarinet", tune: `${REMEMBER} | b4/4 e5/4 g/8 | c#5/4 f#/4 a/8 | d5/4 g/4 b/8 | a/12 -/4` },
      // Off again. It stops short where it did the first time, then finds the way.
      { chords: "Dadd9 Dadd9/F# G6 Em7 | Bm7 A7 Gmaj7 A7sus4 | D/A,A7 D G6 A7sus4", by: "flute", tune: `${SET_OFF} | f#/4 e/4 d/4 b4/4 | e5/16 | f#/4 g/2 f#/2 e/8 | d/16 | -/16 | -/16` },
    ],
  });
  return { home, road };
};

const b = () => {
  // Two tunes that are one idea. The town breathes out: g, e f, e, d, falling.
  // The road turns it upside down and breathes in: g, b a, b, c, rising. Same
  // rhythm both times (half, two eighths, quarter, long): in three it sways and
  // stops, in four it steps out. Each has the other's tune in its middle.

  // The part underneath, voiced by hand: four notes a chord, low to high, wide
  // apart. The patterns say which finger (0 to 3) and how long, round and round,
  // and own changes single bars, counted from 1, or from -1 at the end.
  const hands = (voicings, patterns, own = {}) => held((room) => {
    const notes = [];
    const all = voicings.split("|");
    if (all.length !== room.bars) throw new Error(`${all.length} bars of hands for ${room.bars} of tune`);
    all.forEach((bar, b) => {
      const grips = bar.split(",").map((g) => g.trim().split(/\s+/).map(pitch));
      let at = 0;
      for (const t of (own[b + 1] || own[b - all.length] || patterns[b % patterns.length]).split(" ")) {
        const [finger, len] = t.split("/").map(Number);
        notes.push({ step: b * room.bar + at, len, midi: grips[Math.floor((at * grips.length) / room.bar)][finger] });
        at += len;
      }
      if (at !== room.bar) throw new Error(`hands: bar ${b + 1} is ${at} long`);
    });
    return { notes, steps: room.steps };
  });

  const ROLL = ["0/2 1/2 2/2 3/2 2/2 1/2", "0/2 1/2 2/2 3/2 2/4"];
  const REST = "0/2 1/2 2/2 3/6";

  const home = song({
    name: "Lamps Out, Shutters Open", where: "In three. A sigh over a harp, and a cello answers", by: "New", tempo: 72, bar: 12, mode: "C D E F G A B", hall: 1.25, calm: true, settled: true,
    simple: [
      { intro: true, chords: "C Cadd9", band: { harp: [8, hands("c3 g3 e4 g4 | c3 g3 d4 g4", ROLL, { 2: REST })] } },
      // The sigh, twice, a third lower the second time. Then it looks up, and stops on a question.
      { chords: "C G6/B Am F | Dm7 C/E F6 Gsus4", band: {
        ocarina: [10, "g5/8 e/2 f/2 | e/4 d/8 | e/8 c/2 d/2 | c/4 a4/8 | d5/6 e/2 f/4 | g/8 e/4 | d/8 c/4 | d/8 -/4"],
        harp: [7, hands("c3 g3 e4 g4 | b2 g3 d4 g4 | a2 e3 c4 e4 | f2 c3 a3 f4 | d3 a3 c4 f4 | e3 g3 c4 g4 | f3 a3 d4 f4 | g3 c4 d4 g4", ROLL, { 8: REST })] } },
      // Again, and this time it gets home.
      { chords: "C G6/B Am F | Dm7 C/E F6 C", band: {
        ocarina: [10, "g5/8 e/2 f/2 | e/4 d/8 | e/8 c/2 d/2 | c/4 a4/8 | d5/6 e/2 f/4 | g/6 f/2 e/4 | d/8 e/4 | c/8 -/4"],
        harp: [7, hands("c3 g3 e4 g4 | b2 g3 d4 g4 | a2 e3 c4 e4 | f2 c3 a3 f4 | d3 a3 c4 f4 | e3 g3 c4 g4 | f3 a3 d4 f4 | c3 g3 e4 g4", ROLL, { 8: REST })] } },
      // Somebody lower down, with the harp above. It starts like the road does, before you know it.
      { chords: "Am7 Dmadd9 C/E Fadd9 | C/G F Dm7 G7sus4", band: {
        cello: [10, "c4/8 e/2 d/2 | e/4 f/8 | g/12 | a/8 g/4 | e/4 d/4 c/4 | a3/12 | d4/8 e/4 | d/8 g/4"],
        harp: [7, hands("a2 e3 g4 c5 | d3 a3 a4 d5 | e3 g3 g4 c5 | f3 c4 c5 f5 | g2 g3 c5 e5 | f2 c3 f4 c5 | d3 a3 a4 c5 | g2 d3 g4 c5", ["0/2 1/2 2/2 3/2 2/4"], { 8: REST })] } },
      // The same sigh over different chords. One borrowed chord, a bar of nothing but harp, and three steps up to the beginning.
      { chords: "Am7 Em7/G Fmaj7 Dm7 | C/E F C/G Fm6 | C Cadd9 G7sus4", band: {
        ocarina: [10, "g5/8 e/2 f/2 | e/4 d/8 | e/8 c/2 d/2 | c/4 a4/8 | e5/6 f/2 g/4 | a/8 f/4 | e/6 d/2 c/4 | d/12 | c/12 | -/12 | d/8 e/2 f/2"],
        harp: [7, hands("a2 e3 c4 g4 | g2 e3 b3 g4 | f2 c3 a3 e4 | d3 a3 c4 f4 | e3 g3 c4 g4 | f3 a3 c4 f4 | g3 c4 e4 g4 | f3 ab3 c4 f4 | c3 g3 e4 g4 | c3 g3 d4 g4 | g2 d3 c4 f4", ROLL, { 8: REST })] } },
    ],
  });

  const STRIDE = ["0/2 2/2 3/2 2/2 1/2 2/2 3/2 2/2"];
  const EASY = "0/2 2/2 3/2 2/2 1/4 2/4";
  const low = (own) => [6, bass(["R/8 V/8", "R/12 w/4"], own, { calm: true })];

  const road = song({
    name: "Further Than the Mill", where: "Ocarina and flute. The town comes back halfway", by: "New", tempo: 108, bar: 16, mode: "G A B C D E F#", hall: 1.15, calm: true, settled: true, step: true,
    simple: [
      { intro: true, chords: "G Cadd9", band: { guitar: [8, hands("d3 g3 b3 d4 | c3 g3 d4 e4", STRIDE)], bass: low() } },
      // The town's sigh, upside down: up, up again from higher, and over the top.
      { chords: "G C G/B Em7 | C G/B Am7 D7sus4", band: {
        ocarina: [10, "g4/8 b/2 a/2 b/4 | c5/12 a4/4 | b/8 d5/2 c/2 d/4 | e/12 d/4 | g/8 e/2 f#/2 e/4 | d/12 b4/4 | c5/6 b4/2 a/4 g/4 | a/12 -/4"],
        guitar: [7, hands("d3 g3 b3 d4 | c3 g3 c4 e4 | d3 g3 d4 g4 | e3 b3 d4 g4 | c3 g3 e4 g4 | d3 g3 d4 g4 | e3 a3 c4 e4 | a2 d3 g3 c4", STRIDE, { 8: EASY })], bass: low() } },
      { chords: "G C Em7 C | Am7 G/B Am7,D7sus4 G", band: {
        ocarina: [10, "g4/8 b/2 a/2 b/4 | c5/12 a4/4 | b/8 d5/2 c/2 d/4 | e/12 d/4 | g/8 e/2 f#/2 e/4 | d/6 c/2 b4/4 d5/4 | c/8 a4/4 b/4 | g/12 -/4"],
        guitar: [7, hands("d3 g3 b3 d4 | c3 g3 c4 e4 | e3 g3 b3 g4 | c3 g3 c4 g4 | e3 a3 c4 g4 | d3 g3 d4 g4 | e3 a3 c4 e4, a2 d3 g3 c4 | d3 g3 b3 d4", STRIDE, { 8: EASY })], bass: low({ 7: "R/8 R/8" }) } },
      // Under the trees for a bit.
      { chords: "Em7 Bm7 C G/B | Am7 C G/B D7sus4", band: {
        flute: [10, "b4/4 e5/8 d/4 | b4/12 a/4 | g/4 c5/8 b4/4 | g/12 -/4 | a/4 c5/4 e/8 | g/12 e/4 | d/6 c/2 b4/4 c5/4 | a4/12 -/4"],
        guitar: [7, hands("e3 b3 d4 g4 | d3 a3 d4 f#4 | c3 g3 c4 e4 | d3 g3 b3 d4 | e3 a3 c4 e4 | c3 g3 e4 g4 | d3 g3 d4 g4 | a2 d3 g3 c4", STRIDE, { 8: EASY })], bass: low() } },
      // Over your shoulder, the town, at its own pitch, taking its time.
      { chords: "C G6/B Am7 Fmaj7", mode: "C D E F G A B", band: {
        ocarina: [10, "g5/8 e/4 f/4 | e/4 d/12 | e/8 c/4 d/4 | c/4 a4/12"],
        guitar: [7, hands("c3 g3 c4 g4 | d3 g3 b3 g4 | e3 a3 c4 g4 | c3 f3 a3 e4", STRIDE)], bass: low() } },
      // And ahead, the top of the hill. The last note waits for the first.
      { chords: "Am7 D7 G C Am7 D7sus4", band: {
        flute: [10, "c5/8 e/8 | d/12 a4/4 | b/8 d5/8 | e/8 g/8 | a/8 g/4 e/4 | d/12 -/4"],
        guitar: [7, hands("e3 a3 c4 g4 | d3 a3 c4 f#4 | d3 g3 b3 g4 | c3 g3 c4 g4 | e3 a3 c4 g4 | a2 d3 g3 c4", STRIDE, { 6: EASY })], bass: low() } },
    ],
  });
  return { home, road };
};

const c = () => {
  /*
    Home. One small shape does nearly all the work: a long note, a short one,
    two even ones, and then somewhere to stand. It falls in the verses and
    climbs in the middle. The verses start away from the home chord, and only
    the last one has it underneath from the first note, with the left hand
    coming down the whole stairs to it.

    One piano plays everything under the tune, so its two hands are one part:
    the left holds the lowest note, the right rolls the rest above it.
  */
  // Two chords in a bar, two notes in the left hand.
  const twice = (room) => Object.fromEntries(room.spans.filter((s) => s.len === 8).map((s) => [Math.floor(s.step / room.bar) + 1, "R/8 R/8"]));
  const twoHands = (right) => (room) => {
    const low = bass(["R/16"], twice(room), { lo: 41, hi: 53 })(room);
    const high = held(play(right, {}, { lo: 53, hi: 65, n: 3 }))(room);
    return { steps: room.steps, notes: [...low.notes, ...high.notes].sort((a, b) => a.step - b.step) };
  };
  const rock = ["-/4 0/2 1/2 2/4 1/4", "-/4 1/2 0/2 2/4 1/4"];

  const wake = "c5/6 bb4/2 a/4 c5/4 | g4/12 -/4 | bb/6 a/2 g/4 d/4 | f/12 -/4 | f/4 g/4 a/4 c5/4 | d/8 c/4 a4/4";
  const under = [7, twoHands(rock)];
  const home = song({
    name: "Bread on the Sill", where: "Soft piano under an ocarina. Two minutes round", by: "New", tempo: 72, bar: 16, mode: "F G A Bb C D E", hall: 1.25,
    calm: true, settled: true,
    simple: [
      { intro: true, chords: "Fadd9 C7sus4", band: { felt: [8, twoHands(rock)] } },
      { chords: "Bbmaj9 Fadd9/A Gm7 Dm7 | Bbmaj9 F/A Gm9 C7sus4,C", band: { ocarina: [10, `${wake} | g/6 a/2 f/4 d/4 | g/12 -/4`], felt: under } },
      { chords: "Bbmaj9 Fadd9/A Gm7 Dm7 | Bbmaj9 F/A Gm7,C7 F", band: { clarinet: [10, `${wake} | bb/6 a/2 g/4 e/4 | f/12 -/4`], felt: under } },
      // Up, left hand and all, to the one high note, and down again.
      { chords: "F/A Bbmaj7 C Dm7 | Am7/C Gm7/Bb Bbm6 C7sus4,C7", band: { flute: [10, "a4/6 bb/2 c5/4 a4/4 | d5/12 -/4 | c/6 d/2 e/4 c/4 | f/12 -/4 | e/6 d/2 c/4 a4/4 | d5/8 bb4/4 g/4 | db5/6 c/2 bb4/8 | g/12 -/4"], felt: under } },
      { chords: "F C/E Bb6/D F/C | Bbmaj9 F/A Gm7,C7 F", band: { ocarina: [10, `${wake} | bb/6 a/2 g/4 e/4 | f/12 -/4`], felt: under } },
      // A breath before it goes round. The piano has it to itself.
      { chords: "Bbmaj9 F/A Gm9 C7sus4,C", band: { felt2: [10, "d5/6 c/2 a4/8 | c5/12 -/4 | a4/6 g/2 f/4 a/4 | g/12 -/4"], felt: under } },
    ],
  });

  /*
    The road. Up a fourth, then step by step back down, like looking up at
    a hill and then at your feet. The bass climbs while the tune comes down,
    until the top. After that it goes down the other side.
  */
  const stride = "a4/4 d5/6 b4/2 c#5/4 | a4/6 f#/2 e/8 | f#/4 b/6 a/2 g/4 | f#/6 d/2 e/8";
  const again = "a4/4 d5/4 d/2 b4/2 c#5/4 | a4/6 f#/2 e/8 | f#/4 b/4 b/2 a/2 g/4 | f#/6 d/2 e/8";
  const there = "a4/4 d5/6 b4/2 c#5/4 | a4/6 f#/2 g/4 b/4 | a/6 g/2 f#/4 e/4";
  const road = calm({
    name: "Hill After Hill", where: "Up a hill and down again, over guitar", by: "New", tempo: 104, bar: 16, mode: "D E F# G A B C#", hall: 1.1,
    intro: { chords: "Dadd9 A7sus4" },
    roll: ["guitar", ["0/4 2/2 3/2 1/4 3/2 2/2", "0/4 1/2 3/2 2/4 1/2 3/2"]],
    step: ["R/8 V/8", "R/8 V/4 w/4"],
    verses: [
      { chords: "D Dadd9/F# Gmaj7 A6 | Bm7 A/C# Em7 A7sus4,A7", tune: `${stride} | a4/4 d5/6 c#/2 b4/4 | c#5/4 d/4 e/8 | d/6 c#/2 b4/4 g/4 | a/12 -/4`, by: "ocarina" },
      { chords: "D Dadd9/F# Gmaj7 A6 | Bm7 D/F#,G D/A,A7 Dadd9", tune: `${again} | ${there} | d/8 -/4 a/4`, by: "ocarina" },
      // Over the top, where you can see how far it goes.
      { chords: "Gmaj7 A/G Bm7 F#m7 | Em9 Cmaj9 G A7sus4,A7", tune: "d5/8 b4/4 d5/4 | e/6 d/2 e/8 | d/8 b4/4 e5/4 | f#/6 e/2 f#/8 | g/8 f#/4 d/4 | e/6 d/2 b4/8 | d5/4 b4/4 a/4 g/4 | a/12 -/4", by: "flute" },
      { chords: "D A/C# Gmaj7/B F#m7 | Bm7 D/F#,G D/A,A7 Dadd9", tune: `${again} | ${there} | d/12 -/4`, by: "ocarina" },
      // Looking back from the stile.
      { chords: "Bm7 F#m7 Gmaj7 D/F# | Em7 D/F# Gmaj7 A7sus4,A7", tune: "f#4/4 b/6 a/2 f#/4 | e/12 -/4 | g/4 b/6 a/2 g/4 | f#/12 -/4 | e/4 g/6 f#/2 e/4 | d/4 f#/4 a/8 | b/6 a/2 b/4 d5/4 | e/8 c#/4 -/4", by: "clarinet" },
    ],
  });
  return { home, road };
};

// Nothing's worked out till it's asked for.
const once = (make) => { let got; return () => (got ??= make()); };
const [A, B, C] = [a, b, c].map(once);
export const DRAFTS = { homeA: () => A().home, homeB: () => B().home, homeC: () => C().home, roadA: () => A().road, roadB: () => B().road, roadC: () => C().road };
