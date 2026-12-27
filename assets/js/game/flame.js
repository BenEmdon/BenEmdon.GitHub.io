/*
  The Long Road to Dawnspire: small fires. A flame is drawn in a few poses,
  dot by dot, and they follow one another without ever keeping time.
*/
import { css } from "./tiles.js?v=k3";
import { MAP } from "./dense.js?v=k3";
const POSES = [
  ["....a....", "...ab....", "...ab.a..", "..abb....", "..abcb...", ".abccb...", ".abcdcba.", "abbcddcba", "abcddddcb", "abcdeedcb", ".bcdeedb.", "..bcddb.."],
  [".....a...", "..a..a...", "....ba...", "....bba..", "...bcba..", "...bccba.", ".abcdcba.", "abccddcb.", "bcdddddcb", "bcdeeddcb", ".bdeeedb.", "..bcddb.."],
  ["...a.....", "...a.....", "...ba..a.", "..abba...", "..abcb...", ".abbccb..", ".abcddcb.", "abcdddcba", "bcddeddcb", "bcdeeedcb", ".bcdeedb.", "..bcddb.."],
  ["....a....", "....a....", "...aba...", "a..abb...", "...bccb..", "..abccba.", ".abcddcb.", ".bcdddcba", "abcdedddb", "bcddeeedb", ".bcdeecb.", "..bcddb.."],
];
const TONES = ["red:5", "clay:7", "gold:7", "gold:9", "gold:12"], made = new Map();
function pose(n, size) {
  const k = `${n}.${size}`; if (made.has(k)) return made.get(k);
  const R = size === 2 ? POSES[n].flatMap((r, j) => (j % 2 ? [r, r] : [r])).map((r) => [...r].flatMap((q, i) => (i % 2 ? [q, q] : [q])).join("")) : POSES[n], c = document.createElement("canvas"); c.width = R[0].length; c.height = R.length; c.dots = true;
  const x = c.getContext("2d"); R.forEach((r, j) => [...r].forEach((q, i) => { if (q !== ".") { x.fillStyle = css(TONES["abcde".indexOf(q)]); x.fillRect(i, j, 1, 1); } })); made.set(k, c); return c;
}
// Its foot at x, y, in the map's units.
export function flame(ctx, x, y, t, size = 1) {
  const beat = Math.floor(t / 130), n = (beat * 7 + (beat >> 2) * 3) % 4, c = pose(n, size); ctx.stamp(c, 0, 0, c.width, c.height, x, y, -(c.width >> 1), -c.height + 1);
  for (let i = 0; i < size + 1; i += 1) { const u = (t / 26 + i * 23) % 40; if (u > 17) continue; const [a, b] = ctx.at(x, y); ctx.fillStyle = css(u < 9 ? "gold:9" : "clay:7"); ctx.own.fillRect(a + Math.round(Math.sin(u / 4 + i * 2) * 3), b - c.height - Math.round(u), 1, 1); }
  void MAP;
}
