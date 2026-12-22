/*
  Lamplight Keep: who you meet, drawn. The big versions for a fight, the
  small ones that walk the floor, your friends, and the princess.
*/

import { Surface, IDX, bayer, sprite } from "./pixels.js?v=k1";
import { body, eye, shade } from "./art.js?v=k1";

const SW = 88;
const SH = 80;
const swap = (src, map) => {
  const s = new Surface(src.w, src.h);
  const to = Object.fromEntries(Object.entries(map).map(([a, b]) => [IDX[a], IDX[b]]));
  for (let i = 0; i < src.px.length; i += 1) s.px[i] = to[src.px[i]] || src.px[i];
  return s;
};

// Shaded metal, lit from the left.
const metal = (s, x0, x1, y, keys = "uvwx") => {
  for (let x = x0; x <= x1; x += 1) {
    const v = (x - x0) / Math.max(1, x1 - x0) + (bayer(x + 60, y) - 8) / 60;
    s.set(x, y, keys[v < 0.22 ? 0 : v < 0.55 ? 1 : v < 0.85 ? 2 : 3]);
  }
};

// Everybody who draws wages here: the same dark somebody inside, and a
// different thing to hold.
function guard({ arm, plume = "G", coat = "G", coatDark = "H", tall = 0, wide = 0, crest = false }) {
  const s = body([[44, 60, 19 + wide, 18], [44, 40 - tall, 13, 12], [44, 72, 22 + wide, 6]], { hem: 6 });
  // the coat
  for (let y = 48 - tall; y < 74; y += 1) {
    const half = Math.round(9 + wide * 0.6 + (y - 48 + tall) * 0.34);
    for (let x = -half; x <= half; x += 1) {
      const v = (x + half) / (2 * half) + (bayer(x + 60, y) - 8) / 40;
      s.set(44 + x, y, Math.abs(x) < 2 ? "k" : v < 0.6 ? coat : coatDark);
    }
  }
  s.rect(33 - wide, 62, 23 + wide * 2, 3, "h"); s.rect(42, 61, 5, 5, "k"); s.rect(43, 62, 3, 3, "J");
  // the helmet
  const top = 20 - tall;
  for (let y = top; y < top + 13; y += 1) {
    const half = Math.round(Math.sqrt(1 - ((top + 13 - y) / 13.5) ** 2) * 14);
    metal(s, 44 - half, 44 + half, y);
  }
  s.rect(27, top + 13, 35, 3, "w"); s.rect(27, top + 13, 35, 1, "u"); s.rect(27, top + 15, 35, 1, "x");
  s.rect(43, top - 2, 3, 15, "u"); s.rect(45, top, 1, 13, "w");
  if (crest) for (let i = 0; i < 22; i += 1) s.rect(34 + i, top - 5 - Math.round(Math.sin((i / 21) * 3.14) * 6), 1, 6, i % 4 ? plume : coatDark);
  else { s.oval(44, top - 4, 3, 4, plume); s.oval(45, top - 6, 2, 2, coatDark); }
  // what looks out from under it
  s.rect(33, top + 16, 23, 10, "V");
  eye(s, 36, top + 18, 5, 6);
  eye(s, 48, top + 18, 5, 6);
  if (arm === "pole") {
    s.rect(70, 4, 3, 74, "i"); s.rect(72, 4, 1, 74, "g");
    for (let i = 0; i < 15; i += 1) s.rect(73, 12 + i, Math.round(Math.sin((i / 14) * 3.14) * 11), 1, i < 4 ? "u" : i < 10 ? "v" : "w");
    s.line(71, 0, 71, 9, "u", 3); s.rect(66, 15, 4, 5, "w");
    s.oval(68, 56, 5, 4, "W"); s.oval(66, 55, 3, 2, "Y"); s.oval(22, 58, 5, 5, "W"); s.oval(21, 57, 3, 2, "Y");
  }
  if (arm === "bow") {
    s.line(18, 50, 70, 50, "i", 4); s.line(18, 52, 70, 52, "g", 2);
    for (let i = -20; i <= 20; i += 1) { const y = 38 + Math.round((i * i) / 45); s.rect(20 + i, y, 1, 3, "h"); s.set(20 + i, y, "j"); }
    s.line(1, 47, 20, 50, "m", 1); s.line(39, 47, 20, 50, "m", 1);
    s.line(20, 30, 20, 48, "u", 1); s.line(17, 32, 20, 28, "k", 2); s.line(23, 32, 20, 28, "k", 2);
    s.oval(34, 54, 5, 4, "W"); s.oval(33, 53, 3, 2, "Y"); s.oval(56, 54, 5, 4, "W"); s.oval(55, 53, 3, 2, "Y");
  }
  if (arm === "torch") {
    s.line(20, 34, 26, 66, "g", 4); s.line(19, 34, 25, 66, "i", 2);
    s.oval(18, 26, 8, 10, "Q", (x, y) => bayer(x, y) < 11); s.oval(18, 24, 6, 9, "O"); s.oval(18, 26, 4, 6, "P"); s.oval(18, 28, 2, 3, "E");
    s.set(12, 10, "O"); s.set(23, 7, "P"); s.set(16, 5, "O");
    s.oval(24, 56, 5, 4, "W"); s.oval(23, 55, 3, 2, "Y"); s.oval(66, 60, 5, 5, "W"); s.oval(65, 58, 3, 2, "Y");
  }
  if (arm === "shield") {
    for (let y = 0; y < 34; y += 1) { const half = y < 20 ? 13 : Math.round(13 * Math.sqrt(1 - ((y - 20) / 14.5) ** 2)); metal(s, 22 - half, 22 + half, 40 + y, "yyzz"); s.set(22 - half, 40 + y, "k"); s.set(22 + half, 40 + y, "J"); }
    s.rect(9, 40, 27, 2, "k"); s.oval(22, 54, 5, 5, "k"); s.oval(22, 54, 2.4, 2.4, "J");
    s.rect(68, 26, 4, 34, "u"); s.rect(71, 26, 1, 34, "w"); s.set(69, 25, "u"); s.set(70, 24, "u"); s.rect(63, 60, 14, 3, "k"); s.rect(68, 63, 4, 7, "g");
    s.oval(70, 66, 5, 4, "W"); s.oval(69, 64, 3, 2, "Y");
  }
  return s;
}

const BIG = {
  gate: () => guard({ arm: "pole", coat: "c", coatDark: "e", plume: "a" }),
  pike: () => guard({ arm: "pole" }),
  archer: () => guard({ arm: "bow", coat: "k", coatDark: "J", plume: "k" }),
  torchy: () => guard({ arm: "torch", coat: "J", coatDark: "K", plume: "O" }),
  watch: () => guard({ arm: "shield", coat: "L", coatDark: "M", plume: "L" }),
  captain: () => guard({ arm: "shield", tall: 8, wide: 7, crest: true }),
  papers: () => shade("draft"),
  blank: () => shade("blankpage"),
  bellows: () => shade("drownedbell"),
  leaning: () => shade("longshadow"),
  lampmoths: () => swap(shade("moths"), { W: "K", X: "J", Y: "P", O: "E", V: "Q", B: "Q" }),
  umber() {
    const s = swap(shade("quiet"), {});
    // Somebody told him a lord wears a collar. He wears two.
    for (let i = 0; i < 40; i += 1) { const x = 24 + i; const y = 45 + Math.round(Math.sin((i / 39) * 3.14) * 5); s.rect(x, y, 1, 4, i % 5 < 3 ? "m" : "o"); }
    s.rect(33, 3, 23, 5, "k"); s.rect(33, 7, 23, 1, "J");
    for (const x of [33, 38, 43, 48, 53]) { s.rect(x, -1, 3, 5, "k"); s.set(x + 1, 0, "E"); }
    for (const [x, k] of [[36, "G"], [44, "R"], [52, "c"]]) s.rect(x, 5, 2, 2, k);
    return s;
  },
  puddle() {
    const s = new Surface(SW, SH);
    for (let y = 48; y < 74; y += 1) { const half = y < 54 ? 8 : y > 68 ? 16 : 6; metal(s, 44 - half, 44 + half, y); }
    for (let y = 32; y < 49; y += 1) metal(s, 44 - Math.round(33 * Math.sqrt(1 - ((y - 32) / 18) ** 2)), 44 + Math.round(33 * Math.sqrt(1 - ((y - 32) / 18) ** 2)), y);
    s.oval(44, 32, 33, 6, "x"); s.oval(44, 31, 31, 5, "W");
    // what lives in it is sitting up
    s.oval(44, 24, 19, 12, "W"); s.oval(40, 20, 12, 7, "X", (x, y) => bayer(x, y) < 12); s.oval(36, 16, 7, 3, "Y", (x, y) => bayer(x, y) < 9);
    eye(s, 34, 20, 6, 8); eye(s, 49, 20, 6, 8);
    for (const [x, y] of [[14, 24], [74, 22], [66, 10], [22, 10]]) { s.oval(x, y, 2, 3, "S"); s.set(x - 1, y - 1, "R"); }
    s.rect(28, 31, 32, 1, "S"); s.rect(20, 33, 14, 1, "R"); s.rect(54, 33, 12, 1, "R");
    return s;
  },
  hound() {
    const s = body([[46, 50, 26, 14], [26, 36, 15, 12], [16, 40, 9, 7], [68, 46, 9, 12]], { hem: 1 });
    for (const x of [28, 38, 58, 68]) { s.rect(x, 58, 6, 17, "W"); s.rect(x, 58, 2, 17, "X"); s.rect(x - 2, 73, 9, 3, "X"); }
    s.line(76, 42, 85, 26, "W", 5); s.line(75, 41, 84, 25, "Y", 1);
    s.line(30, 26, 38, 14, "W", 6); s.line(20, 26, 20, 12, "W", 6); s.line(19, 25, 19, 13, "Y", 1);
    eye(s, 17, 31, 5, 6); eye(s, 29, 31, 5, 6);
    s.oval(9, 38, 3, 2, "V"); s.line(12, 46, 26, 47, "E", 1); for (const x of [14, 18, 22]) s.rect(x, 47, 2, 2, "E");
    s.rect(34, 40, 5, 14, "G"); s.rect(37, 40, 2, 14, "H"); s.oval(35, 55, 3, 3, "k");
    return s;
  },
  cask() {
    const s = new Surface(SW, SH);
    for (let y = 12; y < 74; y += 1) {
      const half = Math.round(20 + 9 * Math.sin(((y - 12) / 62) * 3.14));
      for (let x = -half; x <= half; x += 1) {
        const v = (x + half) / (2 * half) + (bayer(x + 60, y) - 8) / 60;
        s.set(44 + x, y, (x + 100) % 9 === 0 ? "h" : v < 0.18 ? "j" : v < 0.6 ? "i" : "g");
      }
      if ([18, 19, 20, 32, 33, 34, 54, 55, 56, 67, 68, 69].includes(y)) metal(s, 44 - half, 44 + half, y);
    }
    s.oval(44, 12, 20, 5, "h"); s.oval(44, 11, 17, 3, "Q"); s.oval(44, 11, 12, 2, "O");
    for (const [x, h] of [[34, 6], [44, 10], [53, 7]]) { s.oval(x, 9 - h / 2, 3, h / 2 + 2, "O"); s.oval(x, 9 - h / 4, 1.6, h / 4 + 1, "P"); }
    s.oval(44, 43, 17, 8, "V"); eye(s, 33, 39, 6, 8); eye(s, 49, 39, 6, 8);
    s.rect(41, 60, 6, 4, "k"); s.rect(43, 64, 2, 5, "O"); s.oval(44, 74, 6, 2, "O"); s.oval(44, 74, 3, 1, "P");
    return s;
  },
  turnip() {
    const s = new Surface(SW, SH);
    for (let y = 22; y < 78; y += 1) {
      const t = (y - 22) / 56;
      const half = Math.round(t < 0.55 ? 28 * Math.sqrt(1 - ((0.35 - t) / 0.42) ** 2) || 6 : 27 * (1 - t) * 1.9);
      for (let x = -half; x <= half; x += 1) {
        const v = (x + half) / (2 * half || 1) + (bayer(x + 60, y) - 8) / 40;
        const low = t > 0.5 + (bayer(x, y) - 8) / 120;
        s.set(44 + x, y, low ? (v < 0.4 ? "l" : v < 0.8 ? "m" : "o") : v < 0.35 ? "L" : v < 0.8 ? "M" : "z");
      }
    }
    for (const [x0, y0, x1, y1] of [[42, 24, 26, 4], [44, 24, 40, 0], [46, 24, 56, 2], [47, 25, 68, 10], [41, 25, 16, 14]]) { s.line(x0, y0, x1, y1, "d", 4); s.line(x0, y0, x1, y1, "c", 2); s.oval(x1, y1 + 3, 6, 5, "c"); s.oval(x1 - 2, y1 + 1, 3, 2, "a"); }
    s.oval(33, 40, 6, 7, "V"); s.oval(55, 40, 6, 7, "V"); eye(s, 31, 37, 4, 6); eye(s, 53, 37, 4, 6);
    s.line(34, 53, 54, 53, "V", 3); for (const x of [36, 42, 48]) s.rect(x, 51, 3, 3, "E");
    s.line(20, 50, 6, 62, "M", 4); s.line(68, 50, 82, 62, "M", 4);
    return s;
  },
  ivy() {
    const s = new Surface(SW, SH);
    for (let k = 0; k < 5; k += 1) for (let y = 2; y < 79; y += 1) {
      const x = 44 + Math.sin(y / 9 + k * 1.7) * (10 + k * 3) + (k - 2) * 3;
      s.rect(Math.round(x), y, 4, 1, k % 2 ? "h" : "g"); s.set(Math.round(x), y, "i");
    }
    for (let i = 0; i < 46; i += 1) {
      const y = 3 + ((i * 29) % 74); const x = 44 + Math.sin(i * 2.4) * (16 + ((i * 7) % 18));
      s.oval(x, y, 5, 4, i % 3 ? "e" : "d"); s.oval(x - 1, y - 1, 3, 2, i % 4 ? "d" : "c"); if (i % 2) s.set(Math.round(x) - 2, Math.round(y) - 2, "b");
    }
    s.oval(44, 34, 16, 11, "V"); eye(s, 33, 29, 7, 9); eye(s, 49, 29, 7, 9);
    s.line(28, 50, 8, 44, "g", 3); s.line(60, 50, 82, 42, "g", 3); for (const [x, y] of [[8, 43], [82, 41], [14, 50], [76, 50]]) { s.oval(x, y, 5, 4, "c"); s.oval(x - 1, y - 1, 2, 1, "a"); }
    return s;
  },
  draught() {
    const s = new Surface(SW, SH);
    for (let i = 0; i < 11; i += 1) for (let x = -38; x <= 38; x += 1) {
      const y = 10 + i * 6 + Math.round(Math.sin(x / 8 + i * 1.3) * 4);
      const edge = Math.abs(x) / (22 + 16 * Math.sin((i / 10) * 3.14));
      for (let t = 0; t < 4; t += 1) if (edge < 1 && bayer(x + 60, y + t) / 16 < 1.1 - edge) s.set(44 + x, y + t, t === 0 ? "t" : t === 1 ? "s" : "r");
    }
    s.oval(44, 34, 18, 12, "V"); eye(s, 31, 28, 7, 10, "R"); eye(s, 50, 28, 7, 10, "R");
    for (let i = 0; i < 7; i += 1) { s.line(33 + i * 4, 47, 35 + i * 4, 52, "l", 2); }
    return s;
  },
};

const RIM = { fire: "J", root: "c", storm: "k", steel: "v", frost: "R" };
const bigs = new Map();
// A body's cold rim takes the colour of its type.
export function foeArt(id, type) {
  const key = `${id}:${type}`;
  if (!bigs.has(key)) {
    const s = BIG[id] ? BIG[id]() : shade(id);
    bigs.set(key, swap(s, { Y: RIM[type] || "Y" }));
  }
  return bigs.get(key);
}

/* ---------- small ones, for the floor ---------- */

const MARK = {
  mudlump: (s) => { s.rect(7, 0, 1, 4, "d"); s.rect(8, 1, 2, 1, "b"); s.rect(5, 1, 2, 1, "c"); s.set(7, 0, "k"); },
  branch: (s) => { s.line(5, 5, 2, 1, "g"); s.line(10, 5, 13, 0, "g"); s.line(8, 4, 8, 1, "h"); s.set(2, 0, "J"); s.set(14, 0, "k"); },
  moths: (s) => { s.rect(1, 5, 3, 4, "J"); s.rect(12, 5, 3, 4, "J"); s.set(2, 6, "P"); s.set(13, 6, "P"); s.set(5, 1, "Y"); s.set(10, 1, "Y"); },
  looseend: (s) => { s.line(8, 4, 11, 1, "G"); s.line(11, 1, 9, 0, "G"); s.set(13, 2, "k"); },
  puddle: (s) => { s.rect(1, 12, 14, 3, "w"); s.rect(1, 12, 14, 1, "u"); s.set(3, 3, "R"); s.set(12, 2, "R"); },
  tangle: (s) => { s.line(1, 4, 14, 12, "g"); s.line(1, 12, 14, 5, "h"); s.set(3, 3, "c"); s.set(12, 4, "c"); },
  papers: (s) => { s.rect(1, 3, 4, 5, "m"); s.rect(11, 1, 4, 5, "m"); s.rect(12, 3, 2, 1, "w"); s.rect(2, 5, 2, 1, "w"); },
  eel: (s) => { s.rect(12, 9, 3, 3, "W"); s.set(14, 7, "k"); s.set(1, 5, "k"); s.set(4, 1, "S"); },
  bellows: (s) => { s.rect(3, 1, 10, 4, "J"); s.rect(3, 1, 3, 4, "k"); s.rect(6, 0, 4, 1, "K"); s.rect(2, 4, 12, 1, "K"); },
  echo: (s) => { for (let y = 5; y < 14; y += 2) { s.set(0, y, "Y"); s.set(15, y, "Y"); } },
  snuffer: (s) => { s.rect(7, 0, 2, 1, "u"); s.rect(6, 1, 4, 1, "v"); s.rect(5, 2, 6, 1, "v"); s.rect(4, 3, 8, 1, "w"); s.rect(2, 4, 12, 1, "x"); },
  cask: (s) => { s.rect(3, 3, 10, 2, "i"); s.rect(3, 12, 10, 1, "w"); s.oval(7.5, 1, 2, 1.4, "O"); s.set(7, 1, "P"); },
  turnip: (s) => { s.line(7, 4, 4, 0, "c"); s.line(8, 4, 11, 0, "c"); s.line(8, 4, 8, 0, "b"); },
  leaning: (s) => { s.rect(6, 0, 5, 4, "W"); s.rect(5, 1, 1, 3, "Y"); },
  ivy: (s) => { for (const [x, y] of [[2, 4], [12, 3], [7, 1], [3, 11], [12, 11], [1, 8], [14, 7]]) { s.rect(x, y, 2, 2, "d"); s.set(x, y, "b"); } },
  draught: (s) => { s.rect(0, 6, 3, 1, "t"); s.rect(12, 9, 4, 1, "s"); s.rect(1, 11, 4, 1, "t"); s.rect(11, 3, 3, 1, "t"); },
  umber: (s) => { s.rect(4, 2, 8, 2, "k"); for (const x of [4, 7, 11]) s.set(x, 1, "k"); s.rect(6, 11, 4, 3, "O"); s.rect(7, 12, 2, 1, "E"); },
};
MARK.lampmoths = (s) => { MARK.moths(s); s.set(2, 6, "E"); s.set(13, 6, "E"); s.set(7, 1, "O"); };
MARK.undertow = (s) => { s.set(2, 3, "R"); s.set(13, 4, "R"); s.rect(4, 2, 8, 1, "Y"); };

const COAT = { gate: ["c", "e"], pike: ["G", "H"], archer: ["k", "J"], torchy: ["J", "K"], watch: ["L", "M"], captain: ["G", "H"] };

const smalls = new Map();
// 16 by 18, facing one of four ways, two frames.
export function mini(id, face, frame, type) {
  const key = `${id}${face}${frame}${type}`;
  if (smalls.has(key)) return smalls.get(key);
  const s = new Surface(16, 18);
  const ex = { l: -2, r: 2, d: 0, u: 0 }[face];
  if (COAT[id]) {
    const [a, b] = COAT[id];
    s.rect(3, 8, 10, 7, a); s.rect(9, 8, 4, 7, b); s.rect(2, 9, 1, 5, b); s.rect(13, 9, 1, 5, b); s.rect(3, 12, 10, 1, "h"); s.rect(7, 12, 2, 1, "k");
    s.rect(4 + frame, 15, 3, 2, "h"); s.rect(9 - frame, 15, 3, 2, "h"); s.rect(4, 17 - frame, 3, 1, "h"); s.rect(9, 16 + frame, 3, 1, "h");
    s.rect(4, 5, 8, 4, "V");
    s.rect(4, 1, 8, 4, "v"); s.rect(4, 1, 3, 3, "u"); s.rect(10, 2, 2, 3, "w"); s.rect(5, 0, 6, 1, "v"); s.rect(2, 4, 12, 1, "x"); s.rect(2, 4, 5, 1, "w");
    if (face !== "u") { const at = face === "d" ? [5, 9] : face === "l" ? [4, 7] : [7, 10]; for (const x of at) s.rect(x, 6, 2, 2, "E"); } else s.rect(4, 5, 8, 3, "v");
    if (id === "captain") { s.rect(4, 0, 8, 1, "G"); s.set(3, 1, "G"); s.set(12, 1, "G"); }
    const hand = face === "l" ? 1 : 14;
    if (["gate", "pike"].includes(id)) { s.rect(hand, 0, 1, 17, "i"); s.rect(hand - (hand > 8 ? 0 : 1), 1, 2, 4, "u"); }
    if (id === "torchy") { s.rect(hand, 6, 1, 7, "g"); s.rect(hand - 1, 3, 3, 3, "O"); s.set(hand, 3 + frame, "E"); }
    if (id === "archer") { s.rect(face === "l" ? 0 : 11, 10, 5, 1, "g"); s.rect(face === "l" ? 1 : 14, 8, 1, 5, "j"); }
    if (["watch", "captain"].includes(id)) { s.rect(face === "r" ? 10 : 1, 8, 5, 6, "y"); s.rect(face === "r" ? 12 : 3, 9, 1, 4, "k"); }
  } else if (id === "hound") {
    s.rect(3, 7, 10, 6, "W"); s.rect(3, 7, 9, 1, RIM[type] || "Y");
    const hx = face === "r" ? 8 : face === "l" ? 1 : 4;
    s.rect(hx, 3, 7, 6, "W"); s.rect(hx, 3, 7, 1, RIM[type] || "Y"); s.rect(hx, 0, 2, 3, "W"); s.rect(hx + 5, 0, 2, 3, "W");
    if (face !== "u") { s.rect(hx + 1, 5, 2, 2, "E"); s.rect(hx + 4, 5, 2, 2, "E"); }
    s.rect(4, 13 - frame, 2, 4, "W"); s.rect(10, 12 + frame, 2, 4, "W"); s.rect(hx + 1, 9, 5, 1, "G");
  } else if (id === "blank") {
    s.rect(3, 2, 10, 14, "l"); s.rect(11, 2, 2, 14, "t"); s.rect(10, 2, 3, 3, "s"); for (let x = 3; x < 13; x += 1) if ((x + frame) % 2) s.set(x, 15, 0);
    if (face !== "u") { s.rect(5 + ex, 7, 2, 3, "B"); s.rect(9 + ex, 7, 2, 3, "B"); }
  } else {
    s.oval(7.5, 9.5, 6, 6, "W");
    for (let y = 3; y < 17; y += 1) for (let x = 1; x < 15; x += 1) {
      if (s.get(x, y) !== IDX.W) continue;
      if (!s.get(x - 1, y) || (!s.get(x, y - 1) && x < 10)) s.set(x, y, RIM[type] || "Y");
      else if (x + y < 15 && bayer(x, y) < 9) s.set(x, y, "X");
    }
    for (let x = 2; x < 14; x += 1) if ((x + frame) % 3) s.rect(x, 14, 1, 2 + ((x + frame) % 2), "V");
    if (face !== "u") { s.rect(4 + ex, 8, 3, 4, "E"); s.rect(9 + ex, 8, 3, 4, "E"); s.set(4 + ex, 8, "V"); s.set(9 + ex, 8, "V"); }
    if (MARK[id]) MARK[id](s);
  }
  smalls.set(key, s);
  return s;
}

/* ---------- friends ---------- */

const FRIENDS = {
  cat: `
..h........h........
.hih......hih.......
.hiihhhhhhiih.......
.hiiiijjiiiih....hh.
.hiiiijjiiiih...hih.
.hiNNijjiNNih...hih.
.hiNEijjiNEih...hih.
.hmmmmIImmmmh..hiih.
..hmmmmmmmmhhhhhih..
..hhmmmmmmhiijiih...
..hiihhhhiijiijiih..
.hiijiijiijiijiiih..
.hiijiijiiiijiiiih..
.hmmiiiiiiiiiiiiih..
.hmmhiihhhhhiihiih..
.hhhhmmh...hmmhmmh..
.....hh.....hh.hh...`,
  hedgehog: `
......h.h.h.........
...h.hghghghh.......
..hghghjhjhghgh.....
.hghjhghghghjhgh....
.ghghjhjhjhghghgh...
hghjhghghghjhjhgh...
hhghghjhjhghghghhh..
hghjhghghghjhhCCCCh.
hhghghjhjhghhCCNCCCh
hghjhghghghhCCCNCCCN
.hhghghjhghhCCCCCCh.
..hhhghghhhDCCCCDh..
...hDDDDDDDDDDDhh...
...hDhh...hDhh......
....hh.....hh.......`,
  imp: `
.........O..........
........OPO.........
.......OPPO.........
.......OPEPO........
......OPEEPO........
......OPEEPO........
.......OPPO.........
........h...........
.....mmmmmmm........
....mlllmmmmo.......
....mlNNlmNNo.......
....mlNElmNEo.......
..mmmlllmmmmommm....
..m.mlmGGGmmo..m....
....mllmmmmoo.......
....mlmmmmmoo.......
....mlmmmmmoo.......
...jjjjjjjjjjj......
....JJJJJJJJJ.......`,
  snowman: `
......zzzzzz........
......zyyyyz........
......zyyyyz........
....zzzzzzzzzz......
......llllll........
.....llNllNltt......
.....llNllNltt......
.....lllJJJJtt......
.....llllllltt......
....GGGGGGGGGG......
g..llllGGlllltt..g..
.ggllllllGGllttgg...
..lllllNlllllltt....
..lllllllllllltt....
..lllllNllllltts....
..lllllllllllttts...
...lllllllllttts....
....tttttttttss.....`,
  cloud: `
........ssss........
.....sssttttss......
...ssttlllllttss....
..stlllllllllllts...
.stllllllllllllttss.
.stllNNllllNNllllts.
stlllNEllllNElllllts
stlllllllllllllllltr
rtlllllllNNlllllttsr
.rrtttttttttttttssr.
...rrrrrrrrrrrrrr...
.....kk...kk...k....
....kk...kk...kk....
...kkkk..kkk..kkk...
.....kk...kk....k...
....kk...kk....k....
....k....k..........`,
  squire: `
........GG..........
.......GGG..........
.....vvvvvvv........
....vuuuvvvww.......
....vuuuvvvww.......
...xxxxxxxxxxxx..u..
....wCCCCCCCw...uvu.
....wCNCCCNCw...uvu.
....wCNCCCNCw...uvu.
.....DCCCCCD....uvu.
....AAAAAAAAA...uvu.
...AAAAkkAAAyy..uvu.
..yyAAAkkAAyyyy.uvu.
..yy.AAAAAAy..CCkkk.
..CC.AAAAAAy...Cgg..
.....hhhhhhh........
.....yyy.yyy........
.....ggg.ggg........`,
  bear: `
..hh..........hh....
.hggh........hggh...
.hgghhhhhhhhhhggh...
..hggggggggggggh....
.hggggggggggggggh...
.hggNNggggggNNggh...
.hggNEggggggNEggh...
.hggggjjjjjjggggh...
.hgggjjjNNjjjgggh...
..hggjjjNNjjjggh....
..hhgggjjjjggghhh...
.hggggggggggggggghh.
hgggiiiiiiiigggggggh
hggiiiiiiiiiigggghgh
hggiiiiiiiiiiggghhgh
hggiiiiiiiiiiggghhh.
.hggiiiiiiiigggggh..
.hhggghhhhhgggghhh..
.hiiigh...hiiiigh...
..hhhh.....hhhhh....`,
};
const pals = new Map();
export function friend(id) {
  if (!pals.has(id)) pals.set(id, sprite(FRIENDS[id].trim().split("\n")));
  return pals.get(id);
}
export const FRIEND_IDS = Object.keys(FRIENDS);

/* ---------- people ---------- */

// Three weeks up a tower, and she has been cutting her own hair.
export const princess = [0, 1].map((f) => sprite(`
......kGkRkG....
.....kkkkkkkk...
....KKKKKKKKKK..
...KJJJJJJJJJJK.
...KJJKKKKKKJJK.
..KJJKCCCCCCKJK.
..KJKCC${f ? "CC" : "NC"}${f ? "NC" : "CN"}CCKJK.
..KJKCCNCCNCCKJ.
..KJKCCCCCCCCKJ.
..KJJKCCGGCCKJJ.
...KJJKDCCDKJJK.
....KTTTTTTTTK..
...TTTTlTTlTTTT.
..CTUTTTlTTTUTTC
..CCTUTTTTTTUTCC
....TTkkkkkkTT..
...TTTTTTTTTTTT.
...TTTUTTTTUTTT.
..TTTTUTTTTUTTTT
..UUUUUUUUUUUUUU
....hhh..hhh....`.trim().split("\n").map((r) => r.replace(/CCCCNCCC/g, "CCCCCCCC"))));

// Her post, folded.
export const bird = [sprite(`
l.........
ll......l.
lll...llt.
.lllllltt.
..llllltk.
...llltt..
....tt....`.trim().split("\n")), sprite(`
..........
........l.
llllllllt.
.llllllttk
..lllltt..
.llltt....
.ltt......`.trim().split("\n"))];
