/*
  The Long Road to Dawnspire: the temples.

  One tune, and every temple has its own way of playing it. It starts with a
  heartbeat and somebody low, and somebody else joins in every time round.
  With a monster about, the drums come in. Somewhere further on there's a
  door, and the music knows what's behind it.
*/

import { song, play, pad, bass, under, same, thread, beat } from "./score.js?v=k3";

const LOW = { lo: 36, hi: 50 };
const A = "d5/6 a4/2 d5/4 e/4 | f/6 e/2 d/8 | c/6 g4/2 c5/4 d/4 | e/12 -/4 | f/6 e/2 f/4 a/4 | g/6 f/2 e/8 | d/4 f/4 e/4 c#/4 | d/12 -/4";
const B = "d5/4 f/4 a/8 | g/4 bb/4 d6/8 | e5/4 g/4 b/8 | a/4 c6/4 e/8 | d/6 c/2 bb5/8 | c6/6 bb5/2 a/8 | g/4 bb/4 a/4 g/4 | a/8 e/4 c#/4";
const CA = "Dm Bb C Am | F C/E Dm,A7 Dm";
const CB = "Dm Gm Em Am | Bb F Gm A7";
const shift = (text, by) => text.replace(/([a-g][#b]?)(\d)\//g, (m, n, o) => `${n}${Number(o) + by}/`);
const P = { lo: 50, hi: 67, n: 4 };
const HEART = bass(["R/2' -/2 R/6 -/6", "R/2' -/2 R/6 w/6"], {}, LOW);
const PACE = bass(["R/4 R/4 V/4 w/4"], {}, LOW);
const FOUR = play(["0/4 1/4 2/4 1/4"], {}, P);
const EIGHT = play(["0/2 1/2 2/2 3/2 2/2 1/2 0/2 1/2"], {}, P);
const THUD = "b-b-------------"; const STEP = "b-b-----n-------"; const MARCH = ["b---n---b-b-n---", "--h---h---h---h-"];

function temple({ up = 0, first, second, third, rolls, chip, ...about }) {
  // How much of it there is: on your own, something's there, it's close.
  const make = (k) => [
    { up, intro: true, chords: "Dm Dm Bb A7", band: { low: [9, HEART], [rolls]: [7, FOUR], drum: [4, beat(THUD, { 4: k ? "b-b---n-n-n-nnnn" : "b-b-----b-b-----" })], ...(k ? { ghosts: [5, pad(57, 72, 2)] } : {}) } },
    { up, chords: CA, band: { [first]: [11, first === "cello" ? shift(A, -1) : A], [rolls]: [7, FOUR], low: [9, HEART], drum: [4, beat(k ? STEP : THUD)], ...(k > 1 ? { strings2: [5, pad(55, 70)] } : {}) } },
    { up, chords: CA, band: { [second]: [11, A], [rolls]: [7, EIGHT], cello: [7, thread(48, 60)], low: [9, k ? PACE : HEART], drum: [4 + k / 2, beat(k > 1 ? MARCH : STEP, { 8: k ? "b-b-n---n-n-nnnn" : STEP })], ...(k ? { [chip]: [5, play(["-/8 4/2' -/2 3/2' -/2"], {}, P)] } : {}) } },
    { up, chords: CB, band: { [third]: [11, B], [rolls]: [7, EIGHT], strings: [7, pad(55, 70)], low: [9, PACE], drum: [5, beat(k ? MARCH : STEP, { 8: "b---n---rrrrrrrr" })], ...(k ? { choir: [5, pad(57, 72)] } : {}), ...(k > 1 ? { horn: [7, under(12, { least: 3 })] } : {}) } },
    { up, chords: CA, band: { strings: [11, shift(A, 1)], horn: [8, same(-12)], choir: [5, pad(57, 72)], [rolls]: [8, EIGHT], low: [10, PACE], drum: [5 + k / 2, beat(MARCH, { 1: ["z---n---b-b-n---"], 8: "b---n---q-q-QQQQ" })], ...(k ? { cello: [8, same(-24)] } : {}), ...(k > 1 ? { [chip]: [6, play(["4/1 3/1 2/1 3/1 4/1 3/1 2/1 3/1 4/1 3/1 2/1 3/1 4/1 3/1 2/1 3/1"], {}, P)] } : {}) } },
    { up, chords: "Bb Gm Em A7", band: { cello: [11, "bb4/8 a/4 bb/4 | g/8 bb/8 | g/4 b/4 e5/8 | c#/12 -/4"], [rolls]: [7, FOUR], low: [9, HEART], drum: [4, beat(THUD, { 4: "b-b-----b-b-----" })], ...(k ? { ghosts: [5, pad(57, 72, 2)] } : {}) } },
  ];
  return song({ by: "New", tempo: 108, bar: 16, mode: "D E F G A Bb C", hall: 1.55, settled: true, fight: "fight", step: true, ...about, simple: make(0), near: make(1), close: make(2) });
}

export const templesea = () => temple({ name: "Below the Tide Line", where: "The seaside temple", up: 0, first: "cello", second: "ocarina", third: "flute", rolls: "harp", chip: "glass" });
export const templewood = () => temple({ name: "Where the Stones Breathe", where: "The forest temple", up: -2, first: "flute", second: "strings", third: "ocarina", rolls: "marimba", chip: "harp" });
export const templesand = () => temple({ name: "Under All That Sand", where: "The desert temple", up: 2, first: "ocarina", second: "cello", third: "strings", rolls: "keys", chip: "marimba" });
export const templefield = () => temple({ name: "Beneath the Barley", where: "The temple in the big field", up: 3, first: "cello", second: "flute", third: "ocarina", rolls: "harp", chip: "marimba" });
