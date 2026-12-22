/*
  Lamplight Keep: everything with a shape of its own.

  Small things are typed out as rows of palette keys (pixels.js has the
  key). Big round things, the trees and the shades, are built the way
  the home page's meadow builds its tree: overlapping ovals for the
  silhouette, then stamps of light clipped inside it, lit from the upper
  left. All of it is drawn once, when the page loads.
*/

import { Surface, sprite, bayer, grain, mulberry32 } from "./pixels.js?v=k3";

/* ---------- the traveller ---------- */

// Hooded, so there is no face to have been given. Four headings, two
// steps each. 7 8 9 are the cloak, light to dark.
const HOOD_FRONT = `
.....999999.....
...9977777799...
..997777777789..
..977788887789..
.99788NNNN88799.
.978NNNNNNNN879.
.978NNNNNNNN879.
.978NENNNNEN879.
.998NENNNNEN899.
..998NNNNNN899..
...9988888899...
..977888888779..
.97778888887779.
.97877888877879.
.97887788778879.
.98888888888889.
..988888888889..
..999988889999..`;

const HOOD_BACK = `
.....999999.....
...9977777799...
..997777777789..
..977777777789..
.99777777777899.
.97777777777889.
.97777777777889.
.97777777778889.
.99777777788899.
..997777888899..
...9999999999...
..977777788889..
.97777777888889.
.97777788888889.
.97777888888889.
.98888888888889.
..988888888889..
..999988889999..`;

const HOOD_SIDE = `
.....999999.....
...9977777799...
..977777777789..
..977777788889..
.9777777788NN9..
.977777788NNNN..
.97777788NNNNN..
.97777788NNENN..
.99777788NNENN..
..9977888NNNN...
...99888888N....
...9778888889...
..977788888889..
..977788888889..
..977788888889..
..987788888889..
..988888888889..
...9999889999...`;

const FEET = {
  stand: ["....hhh..hhh....", "....ggh..ggh...."],
  left: ["....hhh..gg.....", "....ggh........."],
  right: [".....gg..hhh....", ".........ggh...."],
  sideA: ["....hhh..hhh....", "...ggh....ggh..."],
  sideB: [".....hhhhh......", "......gghh......"],
};

function figure(body, feet) {
  return sprite([...body.trim().split(/\s+/), ...feet]);
}

export const hero = {
  down: [figure(HOOD_FRONT, FEET.stand), figure(HOOD_FRONT, FEET.left), figure(HOOD_FRONT, FEET.stand), figure(HOOD_FRONT, FEET.right)],
  up: [figure(HOOD_BACK, FEET.stand), figure(HOOD_BACK, FEET.left), figure(HOOD_BACK, FEET.stand), figure(HOOD_BACK, FEET.right)],
  side: [figure(HOOD_SIDE, FEET.sideB), figure(HOOD_SIDE, FEET.sideA), figure(HOOD_SIDE, FEET.sideB), figure(HOOD_SIDE, FEET.sideA)],
};

export const lantern = [
  sprite(`
..h..
.jjj.
jOPOj
jPEPj
jOPOj
.jjj.`),
  sprite(`
..h..
.jjj.
jOOOj
jPEOj
jOPPj
.jjj.`),
];

/* ---------- people ---------- */

// The keeper: a wide hat, a long coat, a pole with no lamp on it.
export const keeper = sprite(`
......zzzz......
.....zyyyyz.....
.....zyyyyz.....
..zzzzkkkkzzzz..
.zyyyyyyyyyyyyz.
..zzCCCCCCCCzz.h
...CCNCCCCNCC..h
...DCCCCCCCCD..h
...lllCDDClll..h
...llllllllll..h
..GGllllllllGG.h
.GGGGllllllGGGCh
.GHGGGllllGGGHCh
.GHGGGGllGGGGH.h
.HHGGGGGGGGGGH.h
..HGGGHGGHGGGH.h
..HHHHHGGHHHHH.h
....hhh..hhh...h
....ggh..ggh...h`);

// The peddler: more pack than person.
export const peddler = sprite(`
....jjjjjjjj....
...jiiiiiiiij...
..jigggggggGij..
..jikkiTTillij..
..jigggggggGij..
..giittiiJJiig..
..ggggggggggggg.
...MMMMMMMMMM...
..MLLLLLLLLLLM..
..MLNNNNNNNNLM..
..MNNkNNNNkNNM..
..MLNNNNNNNNLM..
...MMNNNNNNMM...
..MLLMMMMMMLLM..
..MLLLLLLLLLLM..
..MLLLLMMLLLLM..
..MMMMMMMMMMMM..
....hhh..hhh....
....ggh..ggh....`);

// A painter, on the flower field.
export const painter = sprite(`
......HHHHHH....
....HHGGGGGGH...
...HGGGGGGGGGH..
....HHHHHHHHH...
...hCCCCCCCCh...
...hCNCCCCNCh...
...hCNCCCCNCh...
...hDCCCCCCDh...
....hDDCCDDh....
...TTTTmmTTTT...
..TTTTmmmmTTTT..
..TUTTmGmmTTUT..
..CUTTmmymTTUC..
..CUTTmkmmTTUC..
...UTTmmmmTTU...
...UUUUUUUUUU...
....yyy..yyy....
....hhh..hhh....
....ggh..ggh....`);

/* ---------- outdoors ---------- */

function crown(s, parts, lights, mask = new Uint8Array(s.w * s.h)) {
  const put = (x, y, k) => { if (mask[y * s.w + x]) s.set(x, y, k); };
  for (const [cx, cy, rx, ry] of parts) {
    s.oval(cx, cy, rx, ry, "f", (x, y) => {
      if (x < 0 || y < 0 || x >= s.w || y >= s.h) return false;
      mask[y * s.w + x] = 1;
      return true;
    });
  }
  for (const [cx, cy, rx, ry, k] of lights) {
    s.oval(cx, cy, rx, ry, k, (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && mask[y * s.w + x]);
  }
  // Rim light along the top, giving out toward the right.
  for (let y = 0; y < s.h; y += 1) {
    for (let x = 0; x < s.w; x += 1) {
      if (!mask[y * s.w + x]) continue;
      const open = y === 0 || !mask[(y - 1) * s.w + x];
      if (open && y < s.h * 0.6) put(x, y, x < s.w * 0.62 ? "b" : "c");
    }
  }
  return mask;
}

function makeTree(seed) {
  const r = mulberry32(seed);
  const s = new Surface(34, 42);
  s.rect(15, 28, 4, 12, "g");
  s.rect(18, 28, 1, 12, "h");
  s.rect(14, 38, 2, 2, "g");
  s.rect(19, 38, 1, 2, "h");
  const j = () => r() * 2 - 1;
  crown(
    s,
    [
      [16.5, 16, 14, 12],
      [8 + j(), 21, 7.5, 7],
      [25 + j(), 21, 7.5, 7],
      [16.5 + j(), 8, 9, 6.5],
      [16.5, 25, 11, 5.5],
    ],
    [
      [19, 20, 11, 9, "e"],
      [9, 23, 6, 5, "e"],
      [15, 15, 10, 8, "d"],
      [8, 19, 5, 4, "d"],
      [13, 10, 7, 4.5, "c"],
      [7, 17, 3, 2, "c"],
      [21, 7 + j(), 3, 1.6, "c"],
      [11 + j(), 7, 3, 1.2, "b"],
      [9 + j(), 12, 1.6, 0.8, "b"],
      [15, 5, 1.6, 0.6, "a"],
      [22 + j(), 17, 2.4, 0.9, "d"],
      [18 + j(), 24, 2.4, 0.9, "d"],
    ]
  );
  return s;
}
export const trees = [makeTree(3), makeTree(11), makeTree(29)];

// The meadow's one tree, met from the ground.
export const oak = (() => {
  const s = new Surface(92, 78);
  for (let y = 40; y < 76; y += 1) {
    const half = y > 64 ? 5 : y > 56 ? 4 : 3;
    s.rect(45 - half, y, half * 2, 1, "g");
    s.rect(45 + half - 2, y, 2, 1, "h");
  }
  s.line(44, 52, 24, 36, "g", 3);
  s.line(46, 50, 66, 36, "h", 3);
  s.rect(37, 74, 4, 2, "g");
  s.rect(50, 74, 4, 2, "h");
  crown(
    s,
    [
      [45, 24, 34, 17],
      [21, 31, 19, 12],
      [70, 31, 19, 12],
      [32, 13, 19, 10],
      [58, 13, 18, 10],
      [45, 36, 26, 9],
      [11, 36, 10, 7],
      [80, 26, 11, 8],
    ],
    [
      [54, 29, 28, 13, "e"],
      [30, 36, 20, 8, "e"],
      [43, 24, 24, 11, "d"],
      [22, 29, 13, 7, "d"],
      [32, 14, 16, 7, "c"],
      [17, 27, 10, 5, "c"],
      [57, 12, 12, 5, "c"],
      [66, 25, 7, 2.5, "d"],
      [27, 9, 7, 2.6, "b"],
      [12, 26, 4, 1.8, "b"],
      [52, 7, 5, 1.6, "b"],
      [40, 20, 6, 1.8, "c"],
      [25, 7, 3, 1, "a"],
      [36, 5, 2, 0.8, "a"],
    ]
  );
  return s;
})();

export const bush = (() => {
  const s = new Surface(16, 14);
  crown(s, [[7.5, 8, 7, 5], [4, 9, 4, 4], [11, 9, 4, 4]], [[8, 9, 5, 3, "e"], [6, 7, 4, 2.4, "d"], [5, 6, 2.4, 1.2, "c"]]);
  return s;
})();

export const rock = sprite(`
.....vvvvv......
...vvuuuuvww....
..vuuuuuvvwww...
.vuuuuvvvvwwwx..
.vuuvvvvvwwwwx..
.vvvvvvvwwwwxx..
.wvvvvwwwwwxxx..
..wwwwwwwxxxx...
...xxxxxxxxx....`);

export const sign = sprite(`
.gggggggggggg.
gjjjjjjjjjjjjh
gjhhjhhhjhhjih
gjjjjjjjjjjjih
gjhhhjhhjhhjih
giiiiiiiiiiiih
.hhhhhhhhhhhh.
.....ggh......
.....ggh......
.....ggh......`);

export const fence = sprite(`
.gg..........gg.
.gh..........gh.
gggggggggggggggg
hhhhhhhhhhhhhhhh
.gh..........gh.
gggggggggggggggg
hhhhhhhhhhhhhhhh
.gh..........gh.
.gh..........gh.
.hh..........hh.`);

export const flowers = [
  sprite([".k..", "kJk.", ".k..", ".c.."]),
  sprite([".l..", "lkl.", ".l..", ".c.."]),
  sprite([".I..", "IGI.", ".I..", ".c.."]),
];

// Tall grass, and the front blades that hide a pair of ankles.
export const tallGrass = sprite(`
...d......d.....
..dc.d...dc..d..
..dc.dc..dc.dc..
.dcb.dcd.dcbdcb.
.dcbddcbddcbdcb.
.dcbdcbbdcbbdcb.
ddcbdcbcdcbcdcbd
dcbbdcbcdcbcdcbd
dcbcdcbcdcbcdccd
dccddccddccddccd
ddedddedddeddded
.eeeeeeeeeeeeee.`);

export const easel = sprite(`
...hhhhhhhhh...
...hmmmmmmmh...
...hmssssmmh...
...hmsslskmh...
...hbbbbbbbh...
...hbccbccch...
...hhhhhhhhh...
....gg...gg....
....g..g..g....
...gg..g..gg...
...g...g...g...
..gg...g...gg..`);

export const cottage = (() => {
  const s = new Surface(72, 66);
  // walls
  s.rect(6, 34, 60, 30, "m");
  s.rect(6, 34, 60, 3, "o");
  s.rect(62, 37, 4, 27, "n");
  s.rect(6, 60, 60, 4, "v");
  for (let x = 6; x < 66; x += 8) s.rect(x, 60, 1, 4, "w");
  // timbers
  for (const x of [6, 26, 46, 63]) s.rect(x, 34, 3, 30, "g");
  s.rect(6, 47, 60, 2, "g");
  // roof: rows of tile, two shades, a darker eave
  for (let y = 0; y < 36; y += 1) {
    const inset = Math.max(0, 10 - Math.floor(y / 3));
    for (let x = inset; x < 72 - inset; x += 1) {
      const row = Math.floor(y / 5);
      const seam = (x + (row % 2) * 4) % 8 === 0;
      let k = y % 5 === 4 ? "z" : seam ? "z" : y % 5 === 0 ? "A" : "y";
      if (x > 71 - inset - 5) k = "z";
      s.set(x, y, k);
    }
  }
  s.rect(0, 33, 72, 3, "B");
  // chimney
  s.rect(52, 0, 9, 10, "w");
  s.rect(52, 0, 9, 2, "v");
  s.rect(59, 2, 2, 8, "x");
  // door
  s.rect(31, 44, 12, 20, "h");
  s.rect(32, 45, 10, 19, "i");
  s.rect(36, 45, 1, 19, "g");
  s.rect(39, 54, 2, 2, "k");
  // windows, lit from inside
  for (const x of [12, 51]) {
    s.rect(x, 40, 10, 9, "h");
    s.rect(x + 1, 41, 8, 7, "P");
    s.rect(x + 5, 41, 1, 7, "h");
    s.rect(x + 1, 44, 8, 1, "h");
  }
  return s;
})();

// The tower on the ridge, the one the home page sees from a long way off:
// spike, overhung crown, banded shaft, a window for the lamp.
export function makeTower(burning) {
  const s = new Surface(44, 104);
  s.rect(21, 0, 2, 10, "x");
  s.rect(10, 10, 24, 5, "v");
  s.rect(10, 10, 24, 1, "u");
  s.rect(8, 15, 28, 4, "w");
  s.rect(8, 18, 28, 1, "x");
  s.rect(12, 19, 20, 22, "x");
  s.rect(14, 19, 16, 22, burning ? "O" : "B");
  if (burning) {
    s.rect(16, 21, 12, 20, "P");
    s.oval(21.5, 33, 3.4, 6, "E");
  } else {
    s.rect(19, 34, 6, 5, "z");
    s.rect(20, 32, 4, 2, "z");
  }
  for (const x of [18, 25]) s.rect(x, 19, 1, 22, "x");
  s.rect(8, 41, 28, 4, "v");
  s.rect(8, 44, 28, 1, "x");
  for (let y = 45; y < 96; y += 1) {
    for (let x = 12; x < 32; x += 1) {
      const row = Math.floor((y - 45) / 5);
      const seam = (y - 45) % 5 === 4 || (x + (row % 2) * 4) % 8 === 0;
      let k = x < 17 ? "u" : x < 26 ? "v" : "w";
      if (seam) k = x < 17 ? "v" : x < 26 ? "w" : "x";
      s.set(x, y, k);
    }
  }
  s.rect(11, 62, 22, 3, "w");
  s.rect(11, 80, 22, 3, "w");
  s.rect(8, 95, 28, 9, "v");
  s.rect(8, 95, 28, 1, "u");
  s.rect(30, 96, 6, 8, "w");
  s.rect(17, 86, 10, 18, "h");
  s.rect(18, 87, 8, 17, "g");
  s.oval(21.5, 86, 4, 2, "h");
  s.rect(24, 95, 1, 2, "k");
  return s;
}

/* ---------- temple things ---------- */

export const chest = [
  sprite(`
.hhhhhhhhhhhhhh.
hjiiiiiiiiiiiigh
hjiiiiiiiiiiiigh
hkkkkkkkkkkkkkkh
hjiiiikEEkiiiigh
hjiiiikhhkiiiigh
hjiiiikkkkiiiigh
hjiiiiiiiiiiiigh
hkkkkkkkkkkkkkkh
hggggggggggggggh
.hhhhhhhhhhhhhh.`),
  sprite(`
.hhhhhhhhhhhhhh.
hggggggggggggggh
hkkkkkkkkkkkkkkh
hBBBBBBBBBBBBBBh
hBBBBBPEEPBBBBBh
hkkkkkkkkkkkkkkh
hjiiiiiiiiiiiigh
hjiiiiiiiiiiiigh
hkkkkkkkkkkkkkkh
hggggggggggggggh
.hhhhhhhhhhhhhh.`),
];

const BOWL = `
.hKKKKKKKKKKKKh.
.hhKKKKKKKKKKhh.
..hhhhhhhhhhhh..
....hKKKKKKh....
.....hKKKKh.....
.....hKKKKh.....
....hKKKKKKh....
...hhhhhhhhhh...`.trim().split(/\s+/);

export const brazier = {
  off: sprite([
    "................", "................", "................", "................",
    "................", "................", "...xx.xxx.xx....", "..xwxxwwxxwxx...", ...BOWL,
  ]),
  on: [
    sprite([
      "................", ".......O........", "......OO..O.....", "...O..OPO.OO....",
      "...OO.OPPOPO....", "...OPOPEEPPO....", "..OPPPEEEEPPO...", "..OPEEEEEEEPO...", ...BOWL,
    ]),
    sprite([
      "................", ".........O......", "....O...OO......", "....OO.OPO..O...",
      "...OPOOPPO.OO...", "...OPPPEEPOPO...", "..OPPEEEEEPPO...", "..OPEEEEEEEPO...", ...BOWL,
    ]),
  ],
};

export const block = sprite(`
1666666666666661
6555555555555543
6544444444444443
6543333333333443
6543455555543443
6543544444453443
654354OPO5453443
654354PEP5453443
654354OPO5453443
6543544444453443
6543455555543443
6543333333333443
6544444444444443
4333333333333332
4222222222222222
1111111111111111`);

export const plate = [
  sprite(`
1111111111111111
1344444444444431
1455555555555541
1454444444444541
1454333333334541
1454344444434541
1454345555434541
145434QOOQ434541
145434QOOQ434541
1454345555434541
1454344444434541
1454333333334541
1454444444444541
1455555555555541
1344444444444431
1111111111111111`),
  sprite(`
1111111111111111
1122222222222211
1233333333333321
1232222222222321
12323OOOOOO32321
1232OPPPPPPO2321
1232OPEEEEPO2321
1232OPEEEEPO2321
1232OPEEEEPO2321
1232OPEEEEPO2321
1232OPPPPPPO2321
12323OOOOOO32321
1232222222222321
1233333333333321
1122222222222211
1111111111111111`),
];

export const bell = sprite(`
..hhhhhhhhhh..
..h...hh...h..
..h...kk...h..
..h..kPkJ..h..
..h.kPkkJJ.h..
..h.kPkkJJ.h..
..h.kPkkJJ.h..
..hkPkkkkJJh..
..hkkkkkJJJh..
..h...KK...h..
..h........h..
.hhh......hhh.`);

export const mirror = {
  "/": sprite(`
............6E..
...........6ER4.
..........6ER4..
.........6ER4...
........6ER4....
.......6ER4.....
......6ER4......
.....6ER4.......
....6ER4........
...6ER4.........
..6ER4..........
..6R4...........
.555555555555555
.444444444444443
..2222222222222.`),
};
mirror["\\"] = (() => {
  const s = new Surface(16, 15);
  for (let i = 0; i < 12; i += 1) {
    s.set(1 + i, i, "6");
    s.set(2 + i, i, "R");
    s.set(3 + i, i, "E");
    s.set(4 + i, i, "4");
  }
  s.rect(1, 12, 15, 1, "5");
  s.rect(1, 13, 15, 1, "4");
  s.rect(2, 14, 13, 1, "2");
  return s;
})();

export const emitter = sprite(`
..555555555555..
.56666666666654.
.56444444444654.
.564SSSSSSS4654.
.564SRRRRRS4654.
.564SREEERS4654.
.564SREEERS4654.
.564SREEERS4654.
.564SRRRRRS4654.
.564SSSSSSS4654.
.56444444444654.
.56666666666654.
.54444444444443.
..3333333333333.
..2222222222222.`);

const crystalRows = `
......66........
.....6776.......
....677786......
....677786......
...67777886.....
...67778886.....
...67778886.....
...67778886.....
....677886......
....677886......
.....6786.......
..555566555555..
..544444444443..
...3333333333...
...2222222222...`.trim().split(/\s+/);
export const crystal = [
  sprite(crystalRows, { 7: "5", 8: "3" }),
  sprite(crystalRows, { 6: "E", 7: "R", 8: "S" }),
];

const chimeRows = `
....111111......
..1177777711....
.177777777781...
.177777777781...
17777777777881..
17777777777881..
17777777777881..
.177777777881...
.178777788881...
..1188888811....
....111111......
.....4444.......
....433333......
...43333332.....
...22222222.....`.trim().split(/\s+/);
export const CHIME_COLOURS = [["G", "H"], ["k", "J"], ["T", "U"], ["L", "M"]];
export const chimes = CHIME_COLOURS.map(([a, b]) => [
  sprite(chimeRows, { 7: b, 8: b }),
  sprite(chimeRows, { 1: "E", 7: a, 8: "P" }),
]);

export const pillar = sprite(`
.1666666666661..
.6555555555543..
.6555555555543..
.1444444444431..
..15444444431...
..15444444431...
..15444444431...
..15444444431...
..15444444431...
..15444444431...
..15444444431...
..15444444431...
..15444444431...
..15444444431...
.1555555555531..
.6555555555543..
.6444444444433..
.1333333333321..`);

export const statue = sprite(`
.....111111.....
....15555541....
...1555555541...
...1551551541...
...1555555541...
...1155555411...
..155111111541..
.15555444555541.
.15545555545541.
.15541555414541.
..1541555414431.
..1541555414431.
..1441555414431.
...11555544111..
...15555544431..
..1155555444311.
.166666666666651
.155555555555541
.133333333333321`);

export const rubble = sprite(`
......111.......
....11555111....
...155554441....
..15555444431...
.111444443111...
.155114431555...
15555411155541..
155544315544431.
144443314444331.
.13333113333311.
..111111111111..`);

export const keyArt = sprite(`
.kkkk...........
kPPkkk..........
kP..kkkkkkkkkkk.
kP..kkJJJJJJJJJ.
kkkkkJ.....kJ.kJ
.JJJJ......JJ.JJ`);

export const well = sprite(`
..hhhhhhhhhhhh..
.hKKKKKKKKKKKKh.
..hhhhhhhhhhhh..
...hjh....hjh...
...hjh.gg.hjh...
.11666666666611.
1665555555555661
165SSSSSSSSSS561
16SRRSSSSSSRSS61
165SSSSRRSSSS561
1665555555555661
1544444444444431
1543444344434431
1333333333333321
.11111111111111.`);

export const bedroll = sprite(`
.......O........
......OPO.......
.....OPEPO......
....OPEEEPO.....
....OPEEEPO.....
...ggOPEPOgg....
..ghhggOgghhgg..
.1hhgggggggghh1.
..11111111111...`);

/* ---------- a shade, seen across a room ---------- */

export const mite = [0, 1].map((f) => {
  const s = new Surface(16, 16);
  s.oval(7.5, 7 + f, 5.5, 5.5, "W");
  s.rect(2, 7 + f, 12, 5, "W");
  s.oval(6, 5 + f, 3.4, 2.6, "X");
  for (let x = 2; x < 14; x += 1) {
    const hang = [2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 2][(x + f * 3) % 12];
    for (let y = 12 + f; y < Math.min(16, 12 + f + hang); y += 1) if (bayer(x, y) < 11) s.set(x, y, "W");
  }
  s.rect(4, 6 + f, 2, 3, "E");
  s.rect(9, 6 + f, 2, 3, "E");
  s.set(4, 3 + f, "Y");
  s.set(5, 2 + f, "Y");
  s.set(6, 1 + f, "Y");
  s.set(7, 1 + f, "Y");
  s.set(3, 4 + f, "Y");
  return s;
});

/* ---------- the shades themselves ---------- */

const SW = 88;
const SH = 80;

// A body out of ovals: deepest shade, a middle, a rim of cold light on
// the upper left, and a hem that comes apart into dither.
export function body(parts, { hem = 14, rim = true } = {}) {
  const s = new Surface(SW, SH);
  const mask = new Uint8Array(SW * SH);
  for (const [cx, cy, rx, ry] of parts) {
    s.oval(cx, cy, rx, ry, "W", (x, y) => {
      if (x < 0 || y < 0 || x >= SW || y >= SH) return false;
      mask[y * SW + x] = 1;
      return true;
    });
  }
  const has = (x, y) => x >= 0 && y >= 0 && x < SW && y < SH && mask[y * SW + x];
  let bottom = 0;
  for (let i = 0; i < mask.length; i += 1) if (mask[i]) bottom = Math.floor(i / SW);
  for (let y = 0; y < SH; y += 1) {
    for (let x = 0; x < SW; x += 1) {
      if (!has(x, y)) continue;
      // Light falls in from the upper left, dithered between shades.
      let depth = 0;
      while (depth < 14 && has(x - depth, y - depth)) depth += 1;
      const lit = 1 - depth / 14;
      if (lit > 0.35 + bayer(x, y) / 28) s.set(x, y, "X");
      let under = 0;
      while (under < 8 && has(x + under, y + under)) under += 1;
      if (under < 5 && bayer(x, y) < 12 - under * 2) s.set(x, y, "V");
      if (rim && (!has(x - 1, y) || !has(x, y - 1)) && x + y < 104 && grain(x >> 1, y >> 1, 5) > 0.12) s.set(x, y, "Y");
      const left = bottom - y;
      if (left < hem && bayer(x, y) / 16 > (left + 1) / hem) {
        s.set(x, y, 0);
        mask[y * SW + x] = 0;
      }
    }
  }
  s.mask = mask;
  return s;
}

export const eye = (s, x, y, w = 4, h = 6, k = "E") => {
  s.rect(x, y, w, h, k);
  s.set(x, y, "W");
  s.set(x + w - 1, y + h - 1, "W");
};

const SHADES = {
  mudlump() {
    const s = body([[44, 48, 26, 20], [30, 56, 18, 14], [60, 56, 17, 13], [44, 36, 14, 10]]);
    eye(s, 33, 44, 5, 7);
    eye(s, 50, 44, 5, 7);
    s.line(40, 57, 48, 57, "V", 2);
    // Something is growing on it, and doing well.
    s.rect(43, 16, 2, 12, "d");
    s.oval(40, 17, 4, 2, "c");
    s.oval(48, 14, 4, 2, "b");
    s.oval(44, 11, 2, 2, "k");
    s.set(44, 11, "J");
    return s;
  },
  branch() {
    const s = body([[44, 52, 14, 18], [44, 34, 11, 14], [40, 64, 18, 8]], { hem: 10 });
    const limb = (x0, y0, x1, y1, t = 3) => { s.line(x0, y0, x1, y1, "h", t); s.line(x0, y0 - 1, x1, y1 - 1, "g", Math.max(1, t - 2)); };
    limb(38, 30, 18, 14); limb(26, 20, 12, 24, 2); limb(24, 18, 22, 5, 2);
    limb(50, 30, 70, 16); limb(62, 22, 78, 26, 2); limb(66, 18, 66, 4, 2);
    limb(44, 24, 45, 6); limb(44, 13, 52, 5, 2);
    limb(32, 50, 16, 56); limb(56, 50, 73, 55);
    for (const [x, y, k] of [[12, 24, "J"], [22, 4, "k"], [66, 4, "J"], [78, 27, "K"], [52, 4, "K"]]) { s.oval(x, y, 3, 2, k); s.set(x - 1, y - 1, "P"); }
    eye(s, 36, 34, 5, 5);
    eye(s, 48, 34, 5, 5);
    return s;
  },
  looseend() {
    const s = new Surface(SW, SH);
    const pts = [];
    for (let i = 0; i <= 150; i += 1) {
      const t = i / 150;
      pts.push([44 + Math.sin(t * 9.4) * (26 - t * 12), 70 - t * 52 + Math.sin(t * 18.8) * 4]);
    }
    for (const [x, y] of pts) s.oval(x, y, 4, 4, "W");
    for (const [x, y] of pts) s.oval(x - 1, y - 1, 2, 2, "X");
    pts.forEach(([x, y], i) => { if (i % 5 < 2) s.oval(x - 2, y - 2, 1, 1, "Y"); });
    const [hx, hy] = pts[pts.length - 1];
    s.oval(hx, hy - 2, 11, 9, "W");
    s.oval(hx - 3, hy - 4, 6, 4, "X");
    eye(s, Math.round(hx) - 7, Math.round(hy) - 5, 4, 5);
    eye(s, Math.round(hx) + 3, Math.round(hy) - 5, 4, 5);
    s.line(hx + 9, hy - 8, hx + 17, hy - 14, "G", 2);
    s.line(hx + 17, hy - 14, hx + 13, hy - 18, "G", 2);
    s.line(hx + 13, hy - 18, hx + 22, hy - 17, "G", 1);
    return s;
  },
  moths() {
    const s = new Surface(SW, SH);
    const moth = (cx, cy, r, k) => {
      s.oval(cx - r, cy - r * 0.3, r, r * 0.8, "W");
      s.oval(cx + r, cy - r * 0.3, r, r * 0.8, "W");
      s.oval(cx - r * 0.8, cy + r * 0.7, r * 0.7, r * 0.6, "V");
      s.oval(cx + r * 0.8, cy + r * 0.7, r * 0.7, r * 0.6, "V");
      s.oval(cx - r, cy - r * 0.4, r * 0.6, r * 0.4, "X");
      s.oval(cx + r, cy - r * 0.4, r * 0.6, r * 0.4, "X");
      s.oval(cx - r, cy - r * 0.35, r * 0.25, r * 0.25, k);
      s.oval(cx + r, cy - r * 0.35, r * 0.25, r * 0.25, k);
      s.oval(cx, cy, r * 0.22, r * 0.9, "Y");
      s.set(Math.round(cx) - 1, Math.round(cy - r * 0.8), "E");
      s.set(Math.round(cx) + 1, Math.round(cy - r * 0.8), "E");
      s.line(cx - 1, cy - r, cx - r * 0.5, cy - r * 1.5, "Y");
      s.line(cx + 1, cy - r, cx + r * 0.5, cy - r * 1.5, "Y");
    };
    moth(44, 38, 17, "O"); moth(16, 24, 7, "k"); moth(74, 22, 8, "O"); moth(18, 60, 6, "O"); moth(70, 60, 7, "k"); moth(46, 70, 4, "k");
    return s;
  },
  tangle() {
    const s = body([[44, 44, 30, 24], [24, 52, 16, 16], [66, 50, 16, 16], [44, 24, 18, 12]], { hem: 6 });
    const r = mulberry32(8);
    for (let n = 0; n < 16; n += 1) {
      let x = 10 + r() * 68;
      let y = 18 + r() * 50;
      let a = r() * 6.3;
      const k = n % 3 === 0 ? "i" : n % 3 === 1 ? "g" : "h";
      for (let i = 0; i < 34; i += 1) {
        a += (r() - 0.5) * 0.9 + 0.09;
        x += Math.cos(a) * 1.6;
        y += Math.sin(a) * 1.3;
        s.oval(x, y, 1.6, 1.6, "h");
        s.oval(x - 0.6, y - 0.8, 0.8, 0.8, k);
      }
    }
    s.oval(44, 44, 14, 10, "V");
    eye(s, 33, 39, 7, 9);
    eye(s, 48, 39, 7, 9);
    for (const [x, y] of [[14, 40], [74, 38], [44, 16], [24, 68], [66, 68]]) { s.oval(x, y, 3, 2, "c"); s.set(x - 1, y - 1, "a"); }
    return s;
  },
  draft() {
    const s = new Surface(SW, SH);
    for (let i = 0; i < 9; i += 1) {
      const y = 14 + i * 7;
      const wide = [16, 26, 32, 34, 32, 28, 22, 16, 9][i];
      for (let x = -wide; x <= wide; x += 1) {
        const yy = y + Math.round(Math.sin(x / 7 + i) * 2);
        const edge = Math.abs(x) / wide;
        for (let t = 0; t < 5; t += 1) {
          if (bayer(x + 60, yy + t) / 16 < 1.25 - edge) s.set(44 + x + i - 4, yy + t, t === 0 ? "Y" : t < 3 ? "X" : "W");
        }
      }
    }
    // Paper, lots of it, none of it finished.
    for (const [x, y] of [[14, 18], [70, 26], [62, 60], [20, 54]]) {
      s.rect(x, y, 9, 11, "m"); s.rect(x + 6, y, 3, 3, "o");
      for (let l = 3; l < 10; l += 2) s.rect(x + 1, y + l, l === 9 ? 2 : 6, 1, "w");
    }
    s.oval(43, 36, 13, 9, "W");
    eye(s, 34, 32, 5, 7);
    eye(s, 48, 32, 5, 7);
    return s;
  },
  eel() {
    const s = new Surface(SW, SH);
    const pts = [];
    for (let i = 0; i <= 200; i += 1) {
      const t = i / 200;
      pts.push([12 + t * 62 + Math.sin(t * 7) * 6, 56 - Math.sin(t * 6.4) * 20 - t * 12, 4 + t * 8]);
    }
    for (const [x, y, r] of pts) s.oval(x, y, r, r, "V");
    for (const [x, y, r] of pts) s.oval(x - 1, y - 2, r * 0.7, r * 0.6, "W");
    pts.forEach(([x, y, r], i) => { if (i % 12 < 6) s.oval(x - 2, y - r * 0.6, 1.6, 1, "Y"); });
    const [hx, hy] = pts[200];
    s.oval(hx, hy, 14, 11, "W");
    s.oval(hx - 4, hy - 4, 8, 5, "X");
    eye(s, Math.round(hx) - 8, Math.round(hy) - 5, 5, 6);
    eye(s, Math.round(hx) + 4, Math.round(hy) - 5, 5, 6);
    s.line(hx - 6, hy + 6, hx + 8, hy + 5, "R", 1);
    for (const [x, y] of [[24, 14], [34, 8], [16, 26], [52, 72], [64, 68]]) s.oval(x, y, 2, 2, "S");
    return s;
  },
  drownedbell() {
    const s = body([[44, 58, 22, 14], [44, 68, 30, 8]], { hem: 12 });
    for (let y = 10; y < 58; y += 1) {
      const t = (y - 10) / 48;
      const half = Math.round(8 + 14 * Math.pow(t, 0.7) + (t > 0.9 ? 4 : 0));
      for (let x = -half; x <= half; x += 1) {
        const e = (x + half) / (2 * half);
        const v = e + (bayer(x + 60, y) - 8) / 60;
        s.set(44 + x, y, v < 0.14 ? "k" : v < 0.45 ? "J" : v < 0.78 ? "K" : "h");
      }
    }
    s.rect(24, 48, 41, 2, "h");
    s.rect(40, 4, 9, 7, "K"); s.rect(43, 6, 3, 3, 0);
    s.oval(44, 34, 13, 8, "V");
    eye(s, 35, 31, 5, 7);
    eye(s, 48, 31, 5, 7);
    s.rect(42, 58, 5, 8, "k"); s.rect(45, 58, 2, 8, "K");
    for (const [x, y] of [[22, 40], [66, 26], [60, 14], [26, 20]]) s.rect(x, y, 2, 6, "c");
    return s;
  },
  undertow() {
    const s = new Surface(SW, SH);
    for (let y = 0; y < SH; y += 1) {
      for (let x = 0; x < SW; x += 1) {
        const dx = (x - 44) / 42;
        const dy = (y - 42) / 36;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const a = Math.atan2(dy, dx);
        const v = Math.sin(a * 3 + d * 11);
        const n = (bayer(x, y) - 8) / 16;
        if (d > 0.86 && bayer(x, y) / 16 < (d - 0.86) / 0.14) continue;
        s.set(x, y, v + n > 0.75 ? "Y" : v + n > 0.1 ? "X" : v + n > -0.6 ? "W" : "V");
      }
    }
    s.oval(44, 42, 17, 13, "V");
    eye(s, 31, 36, 8, 11);
    eye(s, 49, 36, 8, 11);
    for (const [x, y] of [[14, 22], [72, 20], [80, 50], [10, 56], [40, 8]]) { s.oval(x, y, 2, 2, "R"); s.set(x, y, "E"); }
    return s;
  },
  echo() {
    const s = new Surface(SW, SH);
    for (const [ox, k, dense] of [[-18, "Y", 5], [18, "Y", 5], [-9, "X", 10], [9, "X", 10], [0, "W", 16]]) {
      for (const [cx, cy, rx, ry] of [[44, 30, 13, 13], [44, 52, 15, 18]]) {
        s.oval(cx + ox, cy, rx, ry, k, (x, y) => bayer(x, y) < dense && (y < 60 || bayer(x + 1, y) > (y - 60) * 1.6));
      }
    }
    eye(s, 36, 26, 5, 7);
    eye(s, 48, 26, 5, 7);
    s.oval(44, 40, 3, 4, "V");
    return s;
  },
  blankpage() {
    const s = new Surface(SW, SH);
    for (let y = 8; y < 72; y += 1) {
      const sway = Math.round(Math.sin(y / 9) * 2);
      for (let x = 20; x < 68; x += 1) {
        const torn = y > 64 && bayer(x, y) / 16 < (y - 64) / 8;
        if (torn) continue;
        const v = (x - 20) / 48 + (y - 8) / 120 + (bayer(x, y) - 8) / 70;
        s.set(x + sway, y, v < 0.7 ? "l" : v < 1.05 ? "t" : "s");
      }
    }
    for (let i = 0; i < 14; i += 1) for (let j = 0; j <= i; j += 1) s.set(68 - i + j - 1, 8 + i, j < i ? "s" : "r");
      s.oval(35, 36, 5, 7, "B");
    s.oval(52, 36, 5, 7, "B");
    s.rect(34, 32, 2, 3, "E");
    s.rect(51, 32, 2, 3, "E");
    s.line(39, 52, 48, 52, "z", 1);
    return s;
  },
  snuffer() {
    const s = body([[44, 56, 20, 20], [44, 40, 14, 12], [44, 70, 26, 8]], { hem: 12 });
    // The hat is a candle snuffer. It is the only hat there is.
    for (let y = 4; y < 36; y += 1) {
      const half = Math.round(2 + (y - 4) * 0.6);
      for (let x = -half; x <= half; x += 1) {
        const v = (x + half) / (2 * half) + (bayer(x + 60, y) - 8) / 60;
        s.set(44 + x, y, v < 0.2 ? "l" : v < 0.5 ? "v" : v < 0.8 ? "w" : "x");
      }
    }
    s.rect(22, 34, 45, 3, "x"); s.rect(22, 34, 45, 1, "u");
    eye(s, 35, 41, 5, 5);
    eye(s, 48, 41, 5, 5);
    s.line(62, 52, 78, 44, "w", 3); s.line(78, 44, 80, 54, "v", 5);
    for (const [x, y] of [[80, 34], [77, 28], [82, 22], [79, 15]]) s.oval(x, y, 2, 1.4, "Y");
    return s;
  },
  longshadow() {
    const s = new Surface(SW, SH);
    for (let y = 4; y < 78; y += 1) {
      const lean = Math.round((78 - y) * 0.32) - 12;
      const half = y < 22 ? 6 + Math.round(Math.sin(((y - 4) / 18) * 3.14) * 4) : 7 + Math.round((y - 22) * 0.1);
      for (let x = -half; x <= half; x += 1) {
        const v = (x + half) / (2 * half) + (bayer(x + 60, y) - 8) / 50;
        s.set(44 + lean + x, y, x === -half ? "Y" : v < 0.35 ? "X" : v < 0.8 ? "W" : "V");
      }
    }
    s.line(40, 34, 14, 58, "W", 4); s.line(14, 58, 8, 74, "W", 3);
    s.line(52, 32, 74, 50, "V", 4); s.line(74, 50, 78, 72, "V", 3);
    for (const x of [4, 8, 12]) s.line(8, 72, x, 79, "W", 1);
    for (const x of [74, 78, 82]) s.line(78, 70, x, 78, "V", 1);
    eye(s, 46, 11, 4, 6);
    eye(s, 55, 11, 4, 6);
    return s;
  },
  // The last one. It is holding something.
  quiet() {
    const s = body([[44, 34, 24, 22], [44, 56, 34, 20], [16, 60, 13, 16], [72, 60, 13, 16], [44, 16, 14, 10]], { hem: 10 });
    s.oval(33, 29, 6, 8, "V");
    s.oval(55, 29, 6, 8, "V");
    s.oval(33, 30, 3, 5, "E");
    s.oval(55, 30, 3, 5, "E");
    // The flame, in both hands.
    s.oval(44, 58, 15, 12, "V");
    s.oval(44, 58, 11, 10, "Q", (x, y) => bayer(x, y) < 9);
    s.oval(44, 57, 5, 8, "O");
    s.oval(44, 59, 3.4, 5, "P");
    s.oval(44, 60, 1.6, 2.6, "E");
    s.oval(29, 62, 6, 4, "X"); s.oval(59, 62, 6, 4, "X");
    s.oval(28, 61, 4, 2, "Y"); s.oval(58, 61, 4, 2, "Y");
    for (const x of [16, 28, 60, 72]) s.line(x, 6 + (x % 5), x + (x < 44 ? 6 : -6), 18, "X", 3);
    return s;
  },
};

const shadeCache = new Map();
export function shade(id) {
  if (!shadeCache.has(id)) shadeCache.set(id, SHADES[id]());
  return shadeCache.get(id);
}
export const SHADE_IDS = Object.keys(SHADES);

/* ---------- card pictures: 14 by 12, on nothing ---------- */

const ICONS = {
  match: `
..........OO..
.........OPPO.
.........OEPO.
.........OPPO.
........gOOO..
.......jg.....
......jg......
.....jg.......
....jg........
...jg.........
..jg..........
..g...........`,
  hands: `
......OO......
.....OPPO.....
.....OPEO.....
......OO......
.D..........D.
DCD........DCD
DCCD......DCCD
DCCCDDDDDDCCCD
.DCCCCCCCCCCD.
..DCCCCCCCCD..
...DDDDDDDD...
..............`,
  twin: `
...O......O...
..OPO....OPO..
..OEO....OEO..
...O......O...
...h......h...
..lmo....lmo..
..lmo....lmo..
..lmo....lmo..
..lmo....lmo..
..lmo....lmo..
.jjjjj..jjjjj.
..............`,
  toss: `
...........O..
.....O....OPO.
..........PEO.
...O....O.OOO.
.........O....
.O.....Q......
......Q.......
...Q.Q........
..DD..........
.DCCD.........
.DCCCD........
..DDD.........`,
  coals: `
..............
......O.......
...O......O...
.......P......
....xx...xx...
..xxOOxxxPOx..
.xOPPOxxOOPOx.
.xxOOxPPOxxxx.
xOPxxOPEPOxOPx
xxOOxxOOOxxOOx
.xxxxxxxxxxxx.
..............`,
  flint: `
..........E...
.........E....
....ww..P..E..
...wvvwE.PE...
..wvuvwPEE....
..wvvwx.PE....
...wwxxx..E...
....xxwvw.....
.....wvuvw....
.....wvvwx....
......wxx.....
..............`,
  hood: `
.....7777.....
....777788....
...77788889...
..777NNNN889..
..77NNNNNN89..
..77NENNEN89..
..77NENNEN89..
..778NNNN889..
.77788888889..
.777788888899.
.777788888899.
..............`,
  hum: `
........kkkk..
.....kkkk..k..
.....k.....k..
.....k.....k..
.....k.....k..
.....k...kkk..
.....k..kkkk..
...kkk..kkk...
..kkkk........
..kkk....J.J..
........J.J...
..............`,
  step: `
..............
..k...........
.k.k.k.k......
k.......k.....
.........k....
....hhh...k...
....hih...hh..
....hiih.hii..
....hiiihiih..
xx..hhhhhhh.xx
wx..........wx
wx..........wx`,
  heave: `
....vvvvvv....
...vuuuvvww...
..vuuvvvvwwx..
..vuvvvvwwwx..
..vvvvvwwwxx..
...wwwwwxxx...
.D...xxx...D..
DCD.......DCD.
DCCD.....DCCD.
.DCCCDDDCCCD..
..DDCCCCCDD...
....DDDDD.....`,
  shutter: `
....jjjjjj....
...j......j...
...jhhhhhhj...
...jgggOPOj...
...jhhhPEPj...
...jgggPEPj...
...jhhhOPOj...
...jgggOOOj...
...jhhhhhhj...
...jjjjjjjj...
....hhhhhh....
..............`,
  breath: `
..............
......ttt.....
.....t...t....
.........t....
.ttttttttt....
..............
.sssssssssss..
............s.
.........s..s.
..........sss.
..rrrrrr......
..............`,
  glance: `
..............
....hhhhhh....
..hhllllllhh..
.hlllyyylllh..
hllyyBByylllh.
hllyBEBByllllh
hllyBBBByllllh
.hllyyyyllllh.
..hhllllllhh..
....hhhhhh....
..............
..............`,
  kindling: `
......O.......
.....OPO..O...
..O..OPPO.....
....OPEPO.....
....OPEEPO....
.....OPPO.....
.g....OO...g..
.jg..hh...gj..
..jghhhhggj...
...jghggjg....
..ghjjjjhhg...
.gh.......hg..`,
  smoke: `
....XX...XX...
..XXYYXXXYYX..
.XYYYYYYYYYYX.
.XYYXYYYYXYYX.
..XX.XYYX.XX..
...XXYYYYXX...
.XXYYYYYYYYX..
XYYYYXXXYYYYX.
XYYXX...XXYYX.
.XX..XYYX.XX..
.....XYYX.....
......XX......`,
  bellows: `
.......hh.....
......hiih....
.....hjiih....
....hjjiih....
...hjhjhih..OO
..hjhjhjhhkOPE
...hjhjhih..OO
....hjjiih....
.....hjiih....
......hiih....
.......hh.....
..............`,
  swing: `
.......h......
.....h.h......
...h...h......
.......h...O..
..jjj..h....O.
.jOPOj.....jjj
.jPEPj....jOPO
.jOPOj....jPEP
..jjj..O..jOPO
...O.O....jjj.
....O..O.O....
..............`,
  song: `
...hhhhhhhh...
..hmmmmmmmoh..
..hmwwwwwmoh..
..hmmmkmmmoh..
..hmwwkwwmoh..
..hmmkkmkmoh..
..hmwkkwkmoh..
..hmmmmkkmoh..
..hmwwwkkmoh..
..hmmmmmmmoh..
...hhhhhhhh...
..............`,
  flask: `
.....gggg.....
......jj......
.....tttt.....
......tt......
.....t..t.....
....tkkkkt....
...tkPPkkkt...
...tkPkkkJt...
...tkkkkJJt...
...tkkkJJJt...
....tttttt....
..............`,
  wind: `
..............
...........P..
..PPPP....PP..
.P....P..PPPP.
......P....P..
.PPPPP....P...
.........P....
OOOOOOOOO.....
.........O....
.O....O..O....
..OOOO.OO.....
..............`,
  steady: `
....7777......
...777788.....
...7N88N8..O..
...7NEEN8.OPO.
...778888.OEO.
..77788888jjj.
.7777888888C..
.777788888889.
.777788888889.
.777788888889.
wwwwwwwwwwwwww
xxxxxxxxxxxxxx`,
  pilot: `
..............
......R.......
.....RSR......
.....RSR......
....RSESR.....
....RSESR.....
.....RSR......
......h.......
...jjjjjjj....
..jiiiiiiig...
..jiiiiiiig...
...ggggggg....`,
  back: `
..........O...
.O.O....OOPO..
..OPO..OPPEPO.
.OPEPOOPEEEPO.
..OPPPPEEEEPO.
.OOPEEEEEEPPO.
..OPPPPEEEEPO.
.OPEPOOPEEEPO.
..OPO..OPPEPO.
.O.O....OOPO..
..........O...
..............`,
  candles: `
......O.......
..O..OPO..O...
.OPO.OEO.OPO..
.OEO..O..OEO..
..O..lmo..O...
.lmo.lmo.lmo..
.lmo.lmo.lmo..
.lmo.lmo.lmo..
.lmo.lmo.lmo..
.lmo.lmo.lmo..
jjjjjjjjjjjjj.
.hhhhhhhhhhh..`,
  shard: `
.......RR.....
......RERS....
.....RERRS....
....RERRSS....
...RERRRS.....
..RERRRSS.....
..RRERRS......
...RRESS......
....RRS.......
.....RS.......
......S.......
..............`,
  snuff: `
..........v...
.........vw...
........vw....
...vvv.vw.....
..vuvwww......
.vuvvwx.......
.vvvwwx.......
..xxxx........
....Y..Y......
...Y..Y.......
....Y..Y......
..............`,
  borrow: `
......O.......
.....OPO......
....OPEPO.....
....OPEPO.....
.....OPO......
......h.......
.DDDDhlmDDDD..
DCCCClmoCCCCD.
.DDDCCCCCDDD..
VVVVVVVVVVVVV.
..W..WW..W....
..............`,
  bonfire: `
......O.......
..O..OPO...O..
.....OPPO.....
...O.PPEPO.O..
..OPOPEEPOOPO.
..OPPPEEEPPPO.
.OPPEEEEEEEPPO
.OPEEEEEEEEEPO
..OPPEEEEEPPO.
.hgghOPPPOhggh
hggggghhhggggg
.hhhhggggghhh.`,
  night: `
.k......l.....
....ll........
..lltt......k.
.lltt.........
.llt....l.....
.llt..........
.lltt.......l.
..llttt.tl....
....llll...k..
.k............
.......l......
..............`,
  allatonce: `
O.....O.....O.
.O...OPO...O..
..O..OPO..O...
...OOPEPOO....
.OOPPEEEPPOO..
OPPEEEEEEEPPO.
.OOPPEEEPPOO..
...OOPEPOO....
..O..OPO..O...
.O...OPO...O..
O.....O.....O.
..............`,
  wishbone: `
..............
.lm........lm.
.lmo......lmo.
..lmo....lmo..
..lmo....lmo..
...lmo..lmo...
...lmo..lmo...
....lmoomo....
.....lmmo.....
.....lmmo.....
......oo......
..............`,
  listener: `
....DDDDD.....
...DCCCCCD....
..DCCDDDCCD...
..DCD...DCD.k.
..DCD..DCCD..k
..DCCD.DCD.k.k
...DCCD.D..k.k
....DCD....k.k
....DCCD...k..
.....DCCD.k...
......DDD.....
..............`,
  echo: `
..............
......k.......
....k.k.k.....
..k.k.k.k.k...
k.k.k.P.k.k.k.
k.k.P.E.P.k.k.
k.k.P.E.P.k.k.
k.k.k.P.k.k.k.
..k.k.k.k.k...
....k.k.k.....
......k.......
..............`,
  daybreak: `
......P.......
..P...P...P...
...P.....P....
.....OOO......
.PP.OPPPO.PP..
...OPEEEPO....
..OPEEEEEPO...
ssssssssssssss
.tttttttttttt.
bbbbbbbbbbbbbb
cccbbcccccbbcc
dddccddddccddd`,
  hoard: `
.hhhhhhhhhhhh.
hGGGGGGGGGGGHh
hGmmmmmmmmmGHh
hGmGGmGmGGmGHh
hGmmmmmmmmmGHh
hGGGGGGGGGGGHh
hJKJKJKJKJKJhh
.jgjgjgjgjgj..
.jgjgjgjgjgj..
.jgjgjgjgjgj..
.jgjgjgjgjgj..
..............`,
  soot: `
..............
.....VV.......
...VVVVVV..V..
..VVWWVVVV....
.VVWWWVVVVV...
.VWWXWVVVVV.V.
.VVWWVVVVVV...
..VVVVVVVVV...
...VVVVVVV....
.V...VVV......
........V.....
..............`,
  // keepsakes
  mug: `
....t...t.....
...t...t......
....t...t.....
..mmmmmmmm....
..mmmmmmoommm.
..mmmmmmoo..m.
..myymmmoo..m.
..mmyymmoommm.
..mmmmmmoo....
..mmmmmmoo....
...mmmmoo.....
..............`,
  thimble: `
....kkkkkk....
...kPPPPkkJ...
...kPkPkkkJ...
..kPkPkPkkJJ..
..kkPkPkkkJJ..
..kPkPkPkkJJ..
..kkPkPkkkJJ..
.kPPPPPkkkJJJ.
.kkkkkkkkJJJJ.
.JJJJJJJJJJJJ.
..............
..............`,
  wing: `
..............
.LL.......LL..
.LIILL.LLIIL..
.LIPIILIIPIL..
.LIIIILIIIIL..
..LIIILIIIL...
...LLIMILL....
..LIILMLIIL...
..LIIL.LIIL...
...LL...LL....
..............
..............`,
  whistle: `
..............
..............
........vvvvv.
.vvvvvvvuuuuvw
vuuuuuuuuNNuvw
vuuNNuuuuuuuvw
vuNwwNuvvvvvvw
vvNwwNvwwwwwww
.vvNNvw.......
..vvvw........
..............
..............`,
  lens: `
....kkkkk.....
...kttttlk....
..ktttllttk...
..kttNtttsk...
..ktttNttsk...
..kttNttssk...
...ktNtssk....
....kkkkkk....
.........hh...
..........hh..
...........hh.
..............`,
  stone: `
..............
.....O...O....
....O...O.....
..............
....KKKKKK....
..KKJJJKKKKh..
.KJJJJKKKKKhh.
.KJJKKKKKKKhh.
.KKKKKKKKhhhh.
..hhhhhhhhhh..
..............
..............`,
  thread: `
..............
....GGGGG.....
..GGG...GGG...
.GG.......GG..
.G...GGG...G..
.G..GG.GG..G..
.GG..GGG..GG..
..GG.....GG...
...GGGGGGG....
.........GG...
...........GG.
.............G`,
  coin: `
.....kkkk.....
...kkPPPPkk...
..kPPkkkkPJk..
.kPPkhhhkkJJk.
.kPkkkhkkkkJk.
.kPkkkhkkkkJk.
.kPkkkhkkkkJk.
.kPPkhhhkkJJk.
..kPPkkkkJJk..
...kkJJJJkk...
.....kkkk.....
..............`,
  shell: `
..............
.....jjjj.....
...jjnnnnjj...
..jnnjjjjnni..
..jnjnnnnjni..
..jnjnjjnjni..
..jnjnnjnjni..
..jnnjjnnjni..
.mjjnnnnnjii..
mNmmjjjjjjiimm
.mmmmmmmmmmmm.
..............`,
  acorn: `
.......h......
......hh......
...ggggggg....
..giigiigig...
..gigiigiigg..
..ggggggggg...
...RRERSSS....
...REERSSS....
...RERRSSS....
....RRSSS.....
.....RSS......
......S.......`,
  copper: `
......KK......
.....K..K.....
.....KKKK.....
....JKKKKh....
...JPKKKKKh...
...JPKKKKKh...
...JPKKKKKh...
..JJKKKKKKhh..
..KKKKKKKKKh..
......hh......
......KK......
..............`,
  boat: `
..............
......l.......
.....llt......
.....llt......
....lllts.....
....lllts.....
...llllttsl...
.llllllttttts.
..lllllttttss.
...lllltttss..
ssssssssssssss
.rrr..rrrr..rr`,
  moon: `
..............
....llll......
...llttll.....
..lltttttl....
..ltttsstll...
..lttttttss...
..lttsttttss..
..lltttttsts..
...ltttttss...
....sstsss....
.....ssss.....
..............`,
  spoon: `
..........vv..
.........vuuv.
........vuuuv.
........vuuvw.
.......vvuvw..
......vuvww...
.....vuv......
....vuv.......
...vuv........
..vuv.........
.vuv..........
.vv...........`,
  oil: `
......kk......
.....kPPk.....
.....kPkk.....
....kPkkJk....
...kPPkkJJk...
...kPkkkJJk...
...kPkkkJJk...
...kkkkJJJk...
....kkJJJk....
.....kkkk.....
..............
..............`,
};
const iconCache = new Map();
export function icon(id) {
  if (!iconCache.has(id)) iconCache.set(id, sprite(ICONS[id] || ICONS.match));
  return iconCache.get(id);
}
export const ICON_IDS = Object.keys(ICONS);

/* ---------- small marks ---------- */

export const marks = {
  bang: sprite(`
.PPP.
.PPP.
.PPP.
..P..
.....
..P..`),
  zzz: sprite(`
YYYY
..Y.
.Y..
YYYY`),
  spark: sprite([".E.", "EPE", ".E."]),
};

/* ---------- figures, three cells by five ---------- */

const DIGITS = {
  0: "###,#.#,#.#,#.#,###", 1: ".#.,##.,.#.,.#.,###", 2: "###,..#,###,#..,###", 3: "###,..#,.##,..#,###", 4: "#.#,#.#,###,..#,..#",
  5: "###,#..,###,..#,###", 6: "###,#..,###,#.#,###", 7: "###,..#,.#.,.#.,.#.", 8: "###,#.#,###,#.#,###", 9: "###,#.#,###,..#,###",
  "+": "...,.#.,###,.#.,...", "-": "...,...,###,...,...",
};
export function figureText(s, text, x, y, k, back = "N") {
  const list = String(text).split("");
  const w = list.length * 4 - 1;
  let at = x - Math.floor(w / 2);
  for (const pass of [back, k]) {
    let cx = at;
    for (const ch of list) {
      const rows = (DIGITS[ch] || DIGITS["-"]).split(",");
      rows.forEach((row, ry) => {
        for (let rx = 0; rx < 3; rx += 1) {
          if (row[rx] !== "#") continue;
          if (pass === back) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.set(cx + rx + dx, y + ry + dy, back);
          else s.set(cx + rx, y + ry, k);
        }
      });
      cx += 4;
    }
  }
}
