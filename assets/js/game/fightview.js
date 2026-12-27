/*
  The Long Road to Dawnspire: the picture of a fight.

  One small canvas, a whole number of screen pixels to a cell. It draws
  from `m`, the fight as far as it's been told, and knows no rules.
  You're on the left and they're on the right. On a tall screen they
  stand further back, up the picture, so everybody still fits.
*/

import { Surface, IDX, bayer, grain } from "./pixels.js?v=k3";
import { boom, ULTS, HUES } from "./fx.js?v=k3";
import { curtain, dotted, edges, fade, fill, flame, ink, pixels, soft } from "./dots.js?v=k3";
import { dense } from "./dense.js?v=k3";
import { one, body, does, reach, place, long, fresh, make, bigUlt, feet, spotsOf, standIn, castBy, finer, LIT, TALL } from "./figures.js?v=k3";
import { STAGE } from "./backs.js?v=k3";
import { SIZE } from "./lamps.js?v=k3";
import { byLantern, lightOf, near, settle } from "./light.js?v=k3";
import { CARDS } from "./cards.js?v=k3";

const hex = (k) => { const v = LIT[IDX[k]]; return `rgb(${v & 255},${(v >> 8) & 255},${(v >> 16) & 255})`; };
const colours = new Map();
export const col = (k) => { if (!colours.has(k)) colours.set(k, hex(k)); return colours.get(k); };
export const hue = (t) => HUES[t || "plain"] || HUES.plain;

// How many cells wide and tall the picture has to be for these ones.
const bodies = (foes) => (foes.length ? foes : [{ id: "ogre" }]).map((f) => body("foe", f.id === "ball" ? "ball-2" : f.id));
export function room(foes, shape) {
  const b = bodies(foes);
  const wide = b.reduce((n, o) => n + o.l + o.r, 0);
  const tall = Math.max(...b.map((o) => (o.tall > 140 ? Math.min(o.tall, 160) - 24 : o.tall))); // big ones may fill the sky
  // On a tall screen they may overlap a little.
  return shape < 1.05 ? [b.length === 1 ? Math.min(190, wide * 0.94) : wide * (b.length > 2 ? 0.64 : 0.72), tall + 56] : [10 + wide * 0.94, tall + 26];
}

// Seen from the side: you and yours on the left, them on the right, on two depths of
// ground so that nobody hides anybody. z: how many dots of this picture go into one
// dot of the buttons and bars, since a bigger scene has smaller dots and the same bars.
export const BAR = 32; // an HP bar and its number, in the bars' dots
const DEEP = 17; // how much further back the back row is, in the bars' dots: enough for one row of bars above the other
export const EYE = 110; // how high the eye is, in the picture's dots: the horizon is this far over the feet, and everything on the ground agrees with it (stages.js)
const back = (n, i) => (n - 1 - i) % 2 === 0; // counted from the gap: the one next to you is always in the back row
// How far apart two neighbours have to be, the nearer one's edge clear of the other's bar and badge.
function apart(p, q, z, badges) {
  const [far, near] = p.far ? [p, q] : [q, p];
  const half = (o) => Math.max(o.l, o.r);
  return Math.max((BAR / 2) * z + half(near) * 0.9, badges ? half(far) * 0.9 + 12 * z : 0, badges ? half(near) + 17 * z : 0, (half(far) + half(near)) * 0.86);
}
const OWN = new Set(["barrel", "mossback"]); // a shut lid or a shell is all the shield they need
const HEAVY = { tangle: 0.5, asker: 0.3, twokings: 0.9, twoking: 0.9, mill: 0.95, firstwarden: 0.95, becalyn: 0.12, gloam: 0.12 }; // the big ones. Whoever stays where they are sends something across (SENDS)
const SENDS = { asker: "sand", becalyn: "arm", gloam: "dark" };
// How many frames after an attack starts it gets to you.
export const LANDS = (id) => (SENDS[id] ? 9 : 3);
// The whole of somebody in one colour, for the first moment of a hit and no longer, even while everything hangs.
const flat = (a, tick) => { if (!a || a.act !== "hurt") return false; if (a.at === undefined) a.at = tick; return tick - a.at < 3; };
// Where the eye is in each picture of their biggest attack, and what he's holding, in dots from where they stand.
const SPOTS = { umber: { eye: [[-20, -153], [-18, -163], [-17, -164], [-22, -155]], fire: [[-42, -131], [-39, -147], [-38, -150], [-42, -133]] }, becalyn: { eye: [[0, -173]] } };
const lanky = (o) => o.tall > 70 && o.tall < 99;
function side(list, z, badges) {
  const flip = badges && list.length > 0 && list.length < 4 && lanky(list[list.length - 1]); // a tall one at the edge stands at the front, or his head's behind the buttons
  const all = list.map((o, i) => ({ ...o, far: back(list.length, i) !== flip }));
  const gaps = all.slice(1).map((o, i) => apart(all[i], o, z, badges));
  const edge = (o) => Math.max(o.l, o.r, (BAR / 2 + 3) * z);
  return { all, gaps, need: all.length ? edge(all[0]) + gaps.reduce((n, v) => n + v, 0) + edge(all[all.length - 1]) : 0, edge };
}
const YOU = 26; // room for you, at the left
// Once somebody's climbed out of it, what he was in takes up no room.
function standing(foes) {
  const i = foes.findIndex((f) => f.id === "firstwarden");
  if (i !== 0 || !foes.some((f) => f.id === "gloam")) return foes;
  return Object.assign(foes.slice(1), { gone: true });
}
const least = (foes, pals, z) => YOU + side(pals.map((o) => body("pal", o.id || o, null, o.more)), z).need + side(bodies(foes), z, true).need + 16;
// Whether this many dots across is enough, before anybody would have to overlap.
export const enough = (w, foes, pals, z) => least(standing(foes), pals, z) <= w - 6;
// And tall enough, so a giant keeps his head, with his sign and the marker over it. (Nobody shrinks for the very top of a tree.)
export const roomy = (h, foes, z, most = 160) => Math.max(...foes.map((f) => Math.min(most, body("foe", f.id).tall))) + (50 + 30) * z <= h;

// On a wide screen the signs stand beside a giant's head, so it's enough that the head itself is in the picture.
export const tops = (h, foes) => Math.max(...foes.map((f) => body("foe", f.id).tall)) + 48 <= h;

export function layout(w, h, foes, boss = false, under = 54, pals = [], z = 1) {
  const wide = w / z > 340;
  foes = standing(foes);
  const need = least(foes, pals, z);
  const inset = Math.max(3, Math.round((w - Math.max(need, Math.min(w - 6, wide ? 400 * z : w))) / 2)); // on a computer both sides come in towards the middle
  const line = h - under;
  const deep = Math.round(DEEP * z);
  const floor = line - deep - 12;
  const mine = side(pals.map((o) => body("pal", o.id || o, null, o.more)), z);
  const theirs = side(bodies(foes), z, true);
  const slack = Math.max(-40, w - inset * 2 - need);
  const give = Math.min(14, (slack * 0.5) / Math.max(1, mine.gaps.length + theirs.gaps.length + 1)); // some of what's left goes between neighbours, the rest in the middle
  const put = (s, from, dir) => { // from the outside edge in
    const out = [];
    let x = from;
    for (let i = s.all.length - 1; i >= 0; i -= 1) {
      x += dir * (i === s.all.length - 1 ? s.edge(s.all[i]) : s.gaps[i] + give);
      out[i] = [Math.round(x), line - (s.all[i].far && s.all.length > 1 && !(boss && dir < 0) ? deep : 0)];
    }
    return out;
  };
  const me = [inset + (pals.length > 1 ? 17 : 13), line];
  const ours = put(mine, inset + YOU + Math.max(0, give), 1);
  const them = put(theirs, w - inset, -1);
  // Where there's room, both sides come in from the edges and stand in the picture: you about a quarter of the way in, they about three quarters.
  const near = () => (ours[0] ? ours[0][0] + mine.edge(mine.all[0]) : me[0] + 16), far = () => them[0][0] - theirs.edge(theirs.all[0]);
  const across = Math.min(w, 400 * z), mean = (l) => l.reduce((n, p) => n + p[0], 0) / l.length;
  let [l, r] = [Math.max(0, w / 2 - across * 0.24 - mean([me, ...ours])), Math.max(0, mean(them) - w / 2 - across * 0.24)];
  const free = Math.max(0, far() - near() - 34 * z); if (l + r > free) { const q = free / (l + r); l *= q; r *= q; }
  for (const p of [me, ...ours]) p[0] = Math.round(p[0] + l);
  for (const p of them) p[0] = Math.round(p[0] - r);
  const last = near(), first = far();
  const mid = Math.round((last + first) / 2);
  if (foes.gone) them.unshift(them[0]);
  return { wide, line, floor, sky: line - EYE / finer(), foes: them, pals: ours, mid, me, hero: ours[0] || me };
}

// The same big figures as the cards, with ink all the way round so they read on anything.
const FIGS = {"x":[2,"#...#",".#.#.","..#..","..#..",".#.#.","#...#"],"0":[0,".###.","#...#","#...#","#...#","#...#","#...#","#...#",".###."],"1":[0,".#.","##.",".#.",".#.",".#.",".#.",".#.","###"],"2":[0,".###.","#...#","....#","...#.","..#..",".#...","#....","#####"],"3":[0,".###.","#...#","....#","..##.","....#","....#","#...#",".###."],"4":[0,"....#.","...##.","..#.#.",".#..#.","#...#.","######","....#.","....#."],"5":[0,"#####","#....","#....","####.","....#","....#","#...#",".###."],"6":[0,".###.","#....","#....","####.","#...#","#...#","#...#",".###."],"7":[0,"#####","....#","....#","...#.","...#.","..#..","..#..","..#.."],"8":[0,".###.","#...#","#...#",".###.","#...#","#...#","#...#",".###."],"9":[0,".###.","#...#","#...#","#...#",".####","....#","....#",".###."],"+":[2,".....",".....",".....",".....","....."],"×":[3,"#..#",".##.",".##.","#..#"]};
// Twice as fine, corners rounded off, as many times as it takes: every dot stays the size of everybody else's.
function rounder(g) {
  const at = (x, y) => !!(g[y] && g[y][x]); const out = [];
  for (let y = 0; y < g.length; y += 1) { const a = []; const b = []; for (let x = 0; x < g[0].length; x += 1) {
    const p = at(x, y); const [u, l, r, d] = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)];
    a.push(l === u && l !== d && u !== r ? u : p, u === r && u !== l && r !== d ? r : p); b.push(d === l && d !== r && l !== u ? l : p, r === d && r !== u && d !== l ? r : p);
  } out.push(a, b); }
  return out;
}
// Three times as fine, the same way.
function third(g) {
  const at = (x, y) => !!(g[y] && g[y][x]); const out = [];
  for (let y = 0; y < g.length; y += 1) { const rows = [[], [], []]; for (let x = 0; x < g[0].length; x += 1) {
    const [a, b, c, d, e, f, q, h, i] = [at(x - 1, y - 1), at(x, y - 1), at(x + 1, y - 1), at(x - 1, y), at(x, y), at(x + 1, y), at(x - 1, y + 1), at(x, y + 1), at(x + 1, y + 1)]; const ok = b !== h && d !== f;
    rows[0].push(ok && d === b ? d : e, ok && ((d === b && e !== c) || (b === f && e !== a)) ? b : e, ok && b === f ? f : e);
    rows[1].push(ok && ((d === b && e !== q) || (d === h && e !== a)) ? d : e, e, ok && ((b === f && e !== i) || (h === f && e !== c)) ? f : e);
    rows[2].push(ok && d === h ? d : e, ok && ((d === h && e !== i) || (h === f && e !== q)) ? h : e, ok && h === f ? f : e);
  } out.push(...rows); }
  return out;
}
const TWO = new Map(Object.entries(HUES).flatMap(([, v]) => [[v[0], v[1]], [v[1], v[2]], [v[2], v[3]]])); // the shade under each colour
// size: 1, 2, 3, 4 or 6 dots to each of the figures' own.
function figures(text, k, size) {
  const list = [...text].map((c) => FIGS[c] || FIGS["0"]);
  const wide = (g) => Math.max(...g.slice(1).map((r) => r.length)) + 1; // bold: each dot is two across
  let g = Array.from({ length: 10 }, () => Array(list.reduce((n, q) => n + wide(q) + 1, 1) + 1).fill(false));
  let at = 1;
  for (const q of list) { q.slice(1).forEach((r, y) => [...r].forEach((d, i) => { if (d === "#") { g[y + q[0] + 1][at + i] = true; g[y + q[0] + 1][at + i + 1] = true; } })); at += wide(q) + 1; }
  let plus = 1; const pluses = list.flatMap((q, n) => { const at = plus; plus += wide(q) + 1; return text[n] === "+" ? [at] : []; });
  for (let n = size; n > 1; n = n % 3 ? n / 2 : n / 3) g = n % 3 ? rounder(g) : third(g);
  const thick = Math.max(1, Math.round(size * 1.6)); // a plus is two plain bars: with its corners off it's a diamond
  for (const p of pluses) for (const [x, y, w, h] of [[(p + 2.5) * size - thick / 2, 3 * size, thick, 5 * size], [p * size, 5.5 * size - thick / 2, 5 * size, thick]]) for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) if (g[Math.round(y) + j]) g[Math.round(y) + j][Math.round(x) + i] = true;
  const [W, H] = [g[0].length, g.length]; const edge = Math.max(1, size >> 1);
  const on = (i, j) => !!(g[j] && g[j][i]);
  const dark = TWO.get(k) || k, [lit, main, low, line] = ["bone4", k, dark, "ink"].map(col), near = new Uint8Array(W * (H + edge));
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) if (g[j][i]) for (let b = -edge - 1; b <= edge; b += 1) for (let a = -edge; a <= edge; a += 1) if (Math.abs(a) + Math.abs(b) < edge * 2 + (edge === 1 ? 1 : 0) && i - a >= 0 && i - a < W && j - b >= 0 && j - b < H + edge) near[(j - b) * W + i - a] = 1;
  const c = pixels(W, H + edge, (i, j) => (on(i, j) ? (size > 1 && !on(i, j - 1) ? lit : size > 1 && (j / H - 0.42) * 2.4 > (bayer(i, j) + 0.5) / 16 ? low : main) : near[j * W + i] ? line : null)); c.dots = true; // light at the top, coming apart into the darker one
  return c;
}

// The light at each hour, laid over the backdrop. Places under a roof have their own.
const HOUR = { dawn: "rgba(250,176,150,.14)", sunset: "rgba(214,96,84,.2)", dusk: "rgba(214,96,84,.2)", night: "rgba(16,20,72,.44)", deep: "rgba(10,10,48,.56)" };

const OVER = { dawn: "#fbe8ee", sunset: "#ffeedd", dusk: "#ffeedd", night: "#c6cef2", gloom: "#d4d9f4", deep: "#b4bae6" };

// The beetle's ball: the more it's rolled over, the bigger. Hitting it knocks some back off.
const grown = (f) => { f.first = f.first || f.max || f.hp || 1; const n = f.hp / f.first; const id = n < 1.35 ? "ball" : n < 2.1 ? "ball-2" : "ball-3"; if (f.wasBall !== id) { f.wasBall = id; f.tall = body("foe", id).tall; } return id; };
// Half the skeletons found a sword. The others found a club.
const wreck = (ctx, x, y, front) => one(ctx, { kind: "foe", id: "wreck", act: front ? "front" : "back" }, x, y);
const drawnAs = (f) => (f.id === "skeleton" && Number(String(f.uid).slice(1)) % 2 ? "skeleton-club" : f.id === "ball" ? grown(f) : f.id);

const TUCKS = {
  grass: [["....a..b...", ".a..ab.ba..", ".ba.bb.b..a", "..bbabbb.ab", "..cbbcbbab."], ["..a.b..", "a.ab.a.", ".bbbbb.", "..cbc.."], ["a..b.", "ba.ba", ".bcb."]],
  sand: [["....aaaaaa...", "..abbbbbbbba.", "abbbcbbcbbbbb"], ["..aaaa..", "abbbbbba", "bbcbbbcb"], [".aaa.", "abbbb"]],
  dust: [["..a..", ".bbc."], [".a", "bc"], ["ab.c"]],
  water: [["..aaaaaaaa..", "aa..bbbb..aa"], [".aaaa.", "a.bb.a"], ["aaaaaa"]],
};

export class FightView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = dense(canvas.getContext("2d"), 1);
    this.w = 0;
  }

  // A shake pulls the place in from the side: what's missing there is what's beside it, once more.
  mend(x, y) {
    const { ctx, D } = this, c = this.canvas, [W, H] = [c.width, c.height], X = Math.round(Math.abs(x) * D) + 1, Y = Math.round(Math.abs(y) * D) + 1;
    const put = ctx.own.drawImage;
    if (x) for (let i = 0; i < X; i++) { const to = x > 0 ? X - 1 - i : W - X + i, from = x > 0 ? X + i : W - X - 1 - i; put(c, from, 0, 1, H, to, 0, 1, H); }
    if (y) for (let i = 0; i < Y; i++) { const to = y > 0 ? Y - 1 - i : H - Y + i, from = y > 0 ? Y + i : H - Y - 1 - i; put(c, 0, from, W, 1, 0, to, W, 1); }
  }

  // Everything's counted in units. D is how many dots there are to one.
  size(w, h, D = 1) {
    if (this.w === w && this.h === h && this.D === D) return;
    this.w = w;
    this.h = h;
    this.D = D;
    const [W, H] = [Math.ceil(w * D), Math.ceil(h * D)];
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx.D = D;
    this.ctx.home();
    this.fx = { buf: new Surface(W, H), lum: new Float32Array(1), light() {}, k: D };
    this.over = make(W, H);
    this.over.dots = true;
    this.octx = this.over.getContext("2d");
    this.img = this.octx.createImageData(W, H);
    this.px = new Uint32Array(this.img.data.buffer);
    this.eight = new Uint32Array(this.fx.buf.px.buffer, 0, this.fx.buf.px.length >> 2); // four of them looked at in one go
  }

  rect(x, y, w, h, k) { this.ctx.fillStyle = col(k); this.ctx.fillRect(x, y, w, h); }
  // A speck with some light in it, n dots across: a bead has a bright corner, and from five up it's a little star.
  bead(x, y, n, k, lit = "bone4") {
    const { ctx, D } = this, z = 1 / D, [X, Y] = [Math.round(x * D) / D, Math.round(y * D) / D], p = (a, b, w, h, c) => { ctx.fillStyle = col(c); ctx.fillRect(X + a * z, Y + b * z, w * z, h * z); };
    if (n < 3) { p(0, 0, n, n, k); return; }
    if (n === 3) { p(-1, 0, 3, 1, k); p(0, -1, 1, 3, k); return; }
    if (n === 4) { p(-1, -2, 2, 4, k); p(-2, -1, 4, 2, k); p(-1, -1, 1, 1, lit); return; }
    const r = n >> 1, q = Math.max(1, Math.round(n / 5)); p(-r, 0, r * 2 + 1, 1, k); p(0, -r, 1, r * 2 + 1, k); p(-q, -q, q * 2 + 1, q * 2 + 1, k); p(-q + 1, 0, q * 2 - 1, 1, lit); p(0, -q + 1, 1, q * 2 - 1, lit);
  }
  dot(x, y, n, k) { const z = n / this.D; this.ctx.fillStyle = col(k); this.ctx.fillRect(x, y, z, z); } // n dots across, whatever they're worth

  // Under everybody's feet, in a check that thins out towards the edge. up: how far off the ground they are.
  // In the ground's own dark colour. This is only the dark where they touch it. The shadow that lies away from the light is castBy's.
  // spots: where each foot is, in dots from the middle and up from the line. The darkest of it is under those.
  shade(x, y, l, r, up = 0, spots = null) {
    const { ctx, D } = this, k = Math.max(0.5, 1 - up / 80), A = Math.max(4, Math.round(((l + r) / 2 + 5) * k * D)), B = Math.max(3, Math.min(24, Math.round(A * 0.26))), wide = A > 40, key = `${A}|${up > 6}|${this.lamp.dark}`;
    this.shades = this.shades || new Map(); if (this.shades.size > 60) this.shades.clear();
    if (!this.shades.has(key)) {
      const c = dotted(A * 2 + 2, B * 2 + 2, this.lamp.dark, (i, j) => { const v = (j - B) / B, u = (i - A) / A, d = Math.hypot(u, v), n = this.lamp.blend ? (1 - d) * Math.max(120, A * 12) : up > 6 ? (1 - d) * 9 : wide ? 9.5 * Math.min(1, (1 - d) * 1.9) : d < 0.62 ? 16 : (1 - (d - 0.62) / 0.38) * 11; return d < 1 && n > bayer(i, j) + 0.5; }); c.dots = true;
      this.shades.set(key, c);
    }
    const c = this.shades.get(key); ctx.stamp(c, 0, 0, c.width, c.height, x + (r - l) / 2, y, -A, -B);
    if (spots && up < 3) for (const [sx, sy, sw] of spots) { const q = Math.max(4, Math.min(13, sw)), id = `spot${q}|${this.lamp.dark}`; if (!this.shades.has(id)) { const e = dotted(q * 2 + 3, 7, this.lamp.dark, (i, j) => (1 - Math.hypot((i - q - 1) / (q + 1), (j - 3) / 3.2)) * 26 > bayer(i, j) + 0.5); e.dots = true; this.shades.set(id, e); } const e = this.shades.get(id); ctx.stamp(e, 0, 0, e.width, e.height, x, y + 1.5, sx - q - 1, sy - 3); }
  }
  // In a place with its own lamps a shadow is the ground itself, one step darker, with a clean edge.
  under(kind, o, id, x, y, up = 0) { if (!fresh(kind, id, o.who, o.more)) return; if (this.lamp.blend) this.ctx.globalCompositeOperation = "multiply"; const f = feet(kind, id, o.who, o.more), b = body(kind, id, o.who, o.more), [l, r, off] = f || [b.l * 0.8, b.r * 0.8, 0]; const way = this.lamp.from((x - this.w / 2) * this.D);
    if (!way.soft && !o.flat) { const c = castBy({ kind, id, who: o.who, more: o.more, gear: o.gear, act: o.now ? o.now[0] : "idle", t: o.now ? o.now[1] : 0 }, way, this.lamp.dark, this.lamp.blend); if (c) { const lift = Math.max(up, off); this.ctx.stamp(c, 0, 0, c.width, c.height, x + lift * way.skew, y - 1 + lift * way.near, -c.ox, -c.oy); } }
    this.shade(x, y - 1.5, l, r, Math.max(up, off), !this.lamp.blend && b.l + b.r > 46 ? spotsOf(kind, id, o.who, o.more) : null); if (this.lamp.blend) this.ctx.globalCompositeOperation = "source-over"; }
  // Turned to the light where they're standing, not where they've jumped to.
  // With the lantern up, everybody's lit by that: you in front, and them on the side they're turned to you with.
  // In a place with its own lamps (lamps.js) they also have to stand out from what's behind them, so it wants to know who it is.
  facing(x, mine = false, who = null, y = 0, going = false) {
    if (this.scene && who) {
      const { D, m$ } = this, b = body(...who), box = [(x - b.l) * D - 9, (y - b.tall) * D - 9, (x + b.r) * D + 9, y * D], e = m$.fx.find((q) => q.age < 12 && !q.small && (q.type === "fire" || q.type === "lightning") && Math.abs(q.x - x) < 150);
      const near = e ? { side: Math.abs(e.x - x) < 14 ? (mine ? -1 : 1) : e.x < x ? 1 : -1, up: e.age < 5 ? 2 : 1, warm: e.type === "fire" } : m$.lit || (mine && m$.anim && m$.anim.act === "cast") ? { side: mine ? -1 : 1, up: 1, warm: true } : null;
      standIn(this.scene.on(x * D, box, near, going)); return;
    }
    if (this.held) standIn(this.held, mine ? -1 : 1); else standIn(this.lamp, this.lamp.from((x - this.w / 2) * this.D).side);
  }
  pale(x) { return !!this.scene && this.scene.lightness([x * this.D - 90, this.m$.at.line * this.D - 130, x * this.D + 90, this.m$.at.line * this.D]) > 52; }
  // A place that comes unlit, with whatever's shining in it just now.
  lights(m, tick, at) {
    const { scene, ctx, D } = this, l = scene.p.lights[0], X = l.x - SIZE.w / 2; if (m.sky) m.sky.drawn = true;
    this.pen = this.pen || { drawImage: ctx.own.drawImage, fillRect: ctx.own.fillRect, save: () => ctx.own.save(), restore: () => ctx.own.restore(), set fillStyle(v) { ctx.fillStyle = v; }, set globalAlpha(v) { ctx.globalAlpha = v; } };
    this.lamp = { ...this.lamp, key: scene.key, tint: [1, 1, 1], dark: `#${scene.p.shade}`, tuck: null, blend: true, from: (x) => { const d = x - X; return { side: d < 0 ? -1 : 1, soft: l.kind === "sky", skew: Math.max(-0.7, Math.min(0.7, d / (l.kind === "moon" ? 260 : 150))), near: l.kind === "moon" ? 0.16 : 0.1 }; } };
    scene.tick(tick * 16.67, m.gloom > 0.22, m.calm); scene.paint(this.pen); const floor = Math.round(at.line * D);
    if (m.lit) scene.burst(this.pen, { x: (at.me[0] + 17) * D, y: floor - 50, r: 170, up: 1, warm: true, floor }); // your lantern, held up
    else if (m.anim && m.anim.act === "cast" && m.anim.age > 3 && m.anim.age < 22) scene.burst(this.pen, { x: (at.me[0] + 14) * D, y: floor - 50, r: m.anim.age < 8 || m.anim.age > 17 ? 66 : 96, up: 1, warm: true, floor });
    for (const e of m.fx) if (!e.small && e.age < 16 && (e.type === "fire" || e.type === "lightning")) scene.burst(this.pen, { x: e.x * D, y: Math.min(floor - 20, e.y * D), r: Math.round((e.big ? 164 : 124) * (e.age < 5 ? 1 : e.age < 10 ? 0.8 : 0.6)), up: 1, warm: e.type === "fire", floor });
  }
  // A flash of fire or lightning is on everybody for a moment, on the side it comes from.
  flash(m, o, x, y, tall) { if (this.scene) return; for (const e of m.fx) if (e.age < 6 && !e.small && (e.type === "fire" || e.type === "lightning")) { const n = 6 - e.age; this.over$(o, x, y, tall, e.type === "fire" ? "gold4" : "bone4", (v) => (v > 0.25 ? n : n * 0.5)); return; } }
  // Somebody who's just been hit has a red edge for a moment. The rest of them is as it was.
  sore(o, x, y) { const e = 1 / this.D; for (const [dx, dy] of [[e, 0], [-e, 0], [0, e], [0, -e]]) one(this.ctx, { ...o, tint: "red3", alpha: 0.9 }, x + dx, y + dy); }
  // The light of the lantern on the ground and the air round you: the place itself, warmer, and coming apart in dots towards the edge.
  pool(x, y, area) {
    const { ctx, D } = this, key = `${x}|${y}|${area}|${this.w}x${this.h}`;
    if (!this.pooled || this.pooled.key !== key) {
      const own = this.canvas.getContext("2d"), X0 = Math.max(0, Math.round((x - 84) * D)), Y0 = Math.max(0, Math.round((y - 84) * D)), W = Math.min(this.canvas.width - X0, Math.round(168 * D)), H = Math.min(this.canvas.height - Y0, Math.round(110 * D)); if (W < 8 || H < 8) return;
      const im = own.getImageData(X0, Y0, W, H), px = new Uint32Array(im.data.buffer), cx = x * D - X0, cy = y * D - Y0;
      for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
        const a = 1 - Math.hypot((i - cx) / (80 * D), (j - cy) / (21 * D)), b = (1 - Math.hypot(i - cx, j - cy + 33 * D) / (58 * D)) * 0.46, v = j > cy - 21 * D ? Math.max(a, b) : b, p = j * W + i, q = (bayer(i + X0, j + Y0) + 0.5) / 16;
        const n = v * 1.7 > q ? (v * 1.7 - 0.8 > q ? 2 : 1) : 0; if (!n) { px[p] = 0; continue; }
        const c = px[p], m = n === 2 ? [2.0, 1.52, 1.0] : [1.5, 1.24, 0.96], s = n === 2 ? [30, 17, 2] : [16, 9, 2];
        px[p] = ((255 << 24) | (Math.min(255, ((c >> 16) & 255) * m[2] + s[2]) << 16) | (Math.min(255, ((c >> 8) & 255) * m[1] + s[1]) << 8) | Math.min(255, (c & 255) * m[0] + s[0])) >>> 0;
      }
      const calm = new Map(); for (let p = 0; p < px.length; p += 1) { const c = px[p]; if (!c) continue; let t = calm.get(c); if (t === undefined) { const [r, g, b] = near([c & 255, (c >> 8) & 255, (c >> 16) & 255]); t = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; calm.set(c, t); } px[p] = t; } // the calm colours only: a bottle on a shelf doesn't light up red
      const c = make(W, H); c.getContext("2d").putImageData(im, 0, 0); c.dots = true; this.pooled = { key, c, X0, Y0 };
    }
    const { c, X0, Y0 } = this.pooled; ctx.stamp(c, 0, 0, c.width, c.height, 0, 0, X0, Y0);
  }
  // What the ones who stay where they are send across the floor at you. u: 0 when it leaves, 1 when it's there.
  sent(f, x0, by, u, tick) {
    const { ctx, D } = this, to = this.m$.at.hero, how = SENDS[f.id], from = x0 - body("foe", drawnAs(f)).l * 0.8, go = Math.min(1, u), x = from + (to[0] - from) * go, y = by + (to[1] - by) * go, gone = Math.max(0, (u - 1) / 0.9);
    if (gone >= 1) return;
    if (how === "sand") { for (let n = 0; n < 16; n += 1) { const w = Math.max(0, go - n * 0.045), X = from + (to[0] - from) * w, up = Math.abs(Math.sin(n * 1.7 + tick)) * (13 - n * 0.5); soft(ctx, X + (n % 3) * 3, y - up - 2, 11 - n * 0.45 + gone * 7, ["#ead9b4", "#d3bd94", "#b59c78"][n % 3], (0.95 - n * 0.04) * (1 - gone), 0.7); } for (let n = 0; n < 9; n += 1) this.bead(x + 6 - n * 4, y - 8 - Math.abs(Math.sin(n * 2.1 + tick * 0.7)) * 20, 3, n % 2 ? "paper3" : "paper2"); return; }
    if (how === "dark") { const Y = by - 60 + (to[1] - 34 - by + 60) * go; for (let n = 8; n >= 0; n -= 1) soft(ctx, x + n * 5, Y - Math.sin(go * 3 + n * 0.7) * 3, 10 - n * 0.8, n % 2 ? "purple1" : "ink", (1 - n * 0.08) * (1 - gone)); soft(ctx, x, Y, 5, "purple3", 1.2 * (1 - gone)); return; }
    // One of her arms, longer than it ought to be: out from her side, over the floor, and its tip round you.
    const z = 1 / D, reach = go * (1 - gone), A = [from + 14, by - 66], C = [from - (from - to[0]) * 0.42, by - 104], B = [to[0] - 6, to[1] - 28], n = Math.max(2, Math.round(Math.abs(A[0] - B[0]) * D * 0.62));
    const at = (v) => { const w = 1 - v, sway = Math.sin(v * 9 - tick * 0.22) * 3.2 * v * w * 4, tip = Math.max(0, v - 0.86) / 0.14; return [w * w * A[0] + 2 * w * v * C[0] + v * v * B[0] + tip * tip * 7, w * w * A[1] + 2 * w * v * C[1] + v * v * B[1] + sway + tip * 7]; };
    const pts = []; for (let i = 0; i <= n; i += 1) { const v = (i / n) * reach; if (v > reach) break; const [X, Y] = at(v); pts.push([Math.round(X * D), Math.round(Y * D), Math.max(1, Math.round((6.2 * (1 - v / Math.max(0.2, reach)) ** 0.8 + 0.9) * D)), i]); }
    const disc = (X, Y, r, ink) => { ctx.fillStyle = ink; for (let j = -r; j <= r; j += 1) { const w = Math.round(Math.sqrt(r * r - j * j)); ctx.fillRect((X - w) * z, (Y + j) * z, (w * 2 + 1) * z, z); } };
    for (const [X, Y, r] of pts) disc(X, Y, r + 1, "#17131c");
    for (const [X, Y, r] of pts) disc(X, Y, r, "#241f2b");
    for (const [X, Y, r, i] of pts) { // light from above, along the top of it, and a row of suckers under
      for (let j = 0; j < r; j += 1) { const t = 1 - j / r; if (t * 0.95 > (bayer(X, Y - r + j) + 0.5) / 16) { ctx.fillStyle = j < r * 0.3 && i % 9 > 1 ? "#566680" : j < r * 0.62 ? "#3d4b60" : "#2a3548"; ctx.fillRect(X * z, (Y - r + 1 + j) * z, z, z); } }
      if (i % 9 === 4 && r > 3) { ctx.fillStyle = "#7c6290"; ctx.fillRect((X - 1) * z, (Y + r - 3) * z, 2 * z, 2 * z); ctx.fillStyle = "#38284c"; ctx.fillRect((X - 1) * z, (Y + r - 1) * z, 3 * z, z); }
      if (i % 16 === 9 && r > 3) { ctx.fillStyle = "#17131c"; for (let j = 0; j < 5; j += 1) ctx.fillRect((X + (j >> 1)) * z, (Y - r - 1 - j) * z, Math.max(1, 3 - (j >> 1)) * z, z); }
    }
  }
  // What grows or lies in front of their feet, so they stand in the place and not on top of it.
  tuck(kind, o, id, x, y) {
    const t = this.lamp.tuck; if (!t || !fresh(kind, id, o.who, o.more)) return; const f = feet(kind, id, o.who, o.more); if (!f || f[2] > 3) return;
    const { ctx, D } = this, z = 1 / D, [how, ...ink] = t, l = x - f[0], w = f[0] + f[1], n = Math.max(2, Math.round(w / 15)), X0 = Math.round(l * D) * z, Y0 = Math.round(y * D) * z;
    for (let i = 0; i < n; i += 1) {
      const g = TUCKS[how][Math.floor(grain(i, Math.round(w), 4) * TUCKS[how].length)], a = X0 + Math.round(((i + 0.15 + grain(i, Math.round(w), 5) * 0.7) / n) * w * D - g[0].length / 2) * z, b = Y0 + (2 + Math.round(grain(i, Math.round(w), 6) * 2) - g.length) * z;
      g.forEach((row, j) => { for (let q = 0; q < row.length; q += 1) if (row[q] !== ".") { ctx.fillStyle = ink["abc".indexOf(row[q])]; ctx.fillRect(a + q * z, b + j * z, z, z); } });
    }
  }

  draw(m, tick) {
    const { ctx, w, h } = this;
    const at = layout(w, h, m.foes, m.boss, m.under, m.pals.filter((o) => !o.gone), m.z);
    m.at = at; this.m$ = m;
    const sh = m.shake > 0 ? Math.min(6, Math.ceil(m.shake / 3)) : 0;
    const jx = sh ? Math.round(Math.sin(tick * 2.3) * sh) : 0;
    const jy = sh ? Math.round(Math.cos(tick * 1.9) * sh * 0.6) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#1a1532";
    ctx.fillRect(0, 0, w, h);
    ctx.translate(jx, jy);
    const area = m.foes.some((o) => o.id === "landlord") ? "wreck" : m.area, stage = STAGE.of ? STAGE.of(area, m.sky) : null, info = STAGE.info && STAGE.info(stage);
    this.lamp = lightOf(stage, m.sky, !!(info && info.inside));
    this.scene = (info && info.lit && STAGE.scene(stage, this.canvas.width, this.canvas.height, Math.round(at.sky * this.D))) || null;
    this.fx.lit = !!this.scene;
    if (this.scene) this.lights(m, tick, at); else place(ctx, area, w, h, at.sky, tick * 16.67, m.sky);
    if (jx || jy) this.mend(jx, jy);
    standIn(this.lamp);
    this.held = m.lit && !this.scene ? byLantern(this.lamp) : null;
    if (m.lit && !this.scene) this.pool(at.me[0] + 17, at.me[1], area); else this.pooled = null;

    this.air(m, tick, at);
    // Something enormous being gathered takes the daylight with it.
    const gather = m.foes.some((f) => f.charge > 0 && !f.gone);
    const grim = m.foes.some((f) => f.raging && !f.gone);
    m.gloom = (m.gloom || 0) + ((gather ? 0.5 : grim ? 0.2 : 0) - (m.gloom || 0)) * 0.06;
    if (m.gloom > 0.03 && !this.scene) for (let j = 0; j < 8; j += 1) fill(ctx, "shade0", m.gloom * 16 * (1.35 - j * 0.1), -8, Math.round((j * (h + 16)) / 32) * 4 - 8, w + 16, Math.round(((j + 1) * (h + 16)) / 32) * 4 - Math.round((j * (h + 16)) / 32) * 4); // darkest overhead
    if (m.water > 0) this.tide(m, tick, at);

    // What you do: a spell leaves your hand, and a blow you take over there yourself.
    if (!m.anim || m.anim.act !== "swing") m.dash = null;
    for (const b of m.beams) if (!b.seen) { b.seen = true; if (b.y0 > h) { if (m.anim && m.anim.act === "swing") { b.hide = true; const o = m.foes.reduce((a, c) => (Math.abs((c.x || 0) - b.x1) < Math.abs((a.x || 0) - b.x1) ? c : a), m.foes[0]); m.dash = m.dash || { x: o.x - body("foe", drawnAs(o)).l * 0.72 - 34 / this.D, y: o.y || at.me[1] }; } else { b.x0 = at.me[0] + 44 / this.D; b.y0 = at.me[1] - 66 / this.D; } } }
    for (const e of m.fx) if (e.type === "frost" && !e.seen) { e.seen = true; if (Math.abs(e.x - (m.hx || 0)) < 4) { e.x += 24 / this.D + 4; if (!m.anim) m.anim = { act: "guard", age: 0, long: long("hero", "guard") }; } } // what's stopped is stopped in front of you
    // The weather stays behind them: nothing in the air ever hides who you're fighting.
    this.front(m, tick, at);
    // Whoever's further back first.
    const order = m.foes.map((_, i) => i).sort((a, c) => at.foes[Math.min(a, at.foes.length - 1)][1] - at.foes[Math.min(c, at.foes.length - 1)][1]);
    for (const i of order) this.foe(m, m.foes[i], i, at, tick);

    m.pals.filter((o) => !o.gone).forEach((o, i) => { o.at = at.pals[i] || at.pals[0]; });
    m.pals.map((o, i) => [o, i]).sort((p, q) => (p[0].at || at.me)[1] - (q[0].at || at.me)[1]).forEach(([o, i]) => this.pal(o, o.at || at.me, tick, i));
    this.you(m, tick);
    if (this.scene) this.scene.over(this.pen);

    for (const b of m.beams) { if (b.hide) continue; // something thrown, and what it leaves behind it
      const t = 1 - b.left / b.for;
      for (let n = 11; n >= 0; n -= 1) { const u = Math.max(0, t - n * 0.035); const x = b.x0 + (b.x1 - b.x0) * u; const y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * b.arc; if (n) soft(ctx, x, y, 9 - n * 0.55, b.k[Math.min(b.k.length - 1, 1 + (n >> 2))], 1 - n * 0.07); else { soft(ctx, x, y, 14, b.k[Math.min(b.k.length - 1, 2)], 0.6); soft(ctx, x, y, 5.5, b.k[1] || b.k[0], 1.6); soft(ctx, x, y, 3.6, b.k[0], 2); this.bead(x - 1, y - 1, 5, "bone4"); } }
    }
    for (const p of m.sparks) this.bead(p.x, p.y, (p.big ? 5 : 3) + (this.D > 1.5 ? 0 : -1), p.k);
    if (m.fx.length || m.ult) {
      const { buf } = this.fx;
      buf.px.fill(0);
      const { D } = this;
      const big = (o) => ({ id: o.id, x: o.x * D, mid: o.mid * D, top: o.top === undefined ? undefined : o.top * D, eye: o.eye && o.eye.map((n) => n * D), fire: o.fire && o.fire.map((n) => n * D) });
      for (const e of m.fx) boom(this.fx, { ...e, x: e.x * D, y: e.y * D, k: e.k * D }, tick);
      if (m.ult && ULTS[m.ult.id]) ULTS[m.ult.id](this.fx, m.ult.age / m.ult.for, tick, { foes: m.foes.map(big), hx: (m.hx || 0) * D, hy: (m.hy || 0) * D });
      // Only the part of it that has anything on it goes any further.
      const { px, eight } = this, W = buf.w, H = buf.h; let [u, d, l, r] = [0, eight.length - 1, W, -1];
      while (u <= d && !eight[u]) u += 1; while (d > u && !eight[d]) d -= 1;
      if (u > d && (W * H) & 3 && buf.px[W * H - 1]) u = d;
      if (u <= d) {
        u = Math.floor((u * 4) / W); d = Math.min(H - 1, Math.floor((d * 4 + 3) / W));
        for (let y = u; y <= d; y += 1) { const o = y * W; let i = 0; while (i < l && !buf.px[o + i]) i += 1; if (i < l) l = i; i = W - 1; while (i > r && !buf.px[o + i]) i -= 1; if (i > r) r = i; }
        const thin = m.ult && m.ult.id === "umber" ? 0xd4ffffff : 0xffffffff; // lights out, and you can still just make out the room
        for (let y = u; y <= d; y += 1) for (let i = y * W + l, e = y * W + r; i <= e; i += 1) { const v = buf.px[i]; px[i] = v ? LIT[v] & thin : 0; }
        this.octx.putImageData(this.img, 0, 0, l, u, r - l + 1, d - u + 1);
        ctx.stamp(this.over, l, u, r - l + 1, d - u + 1, 0, 0, l, u);
      }
      if (m.ult) bigUlt(ctx, m.ult.id, { t: m.ult.age / m.ult.for, tick, w, h, hx: Math.round(m.hx || w * 0.15), hy: Math.round(m.hy || h - 50), floor: at.floor || h - 80, foe: m.foes.find((f) => f.id === m.ult.id) });
      if (m.ult && m.ult.id === "gloam") this.shadowed(m, tick, m.ult.age / m.ult.for);
    }
    standIn(null);
    for (const n of m.floats) this.number(n);
    if (jx || jy) ctx.translate(-jx, -jy);
    if (m.hurt > 0) edges(ctx, "red2", Math.min(0.5, m.hurt / 36), w, h);
    if (m.white > 0 && (m.whiteKey || "bone4") === "bone4") soft(ctx, (m.hx || w * 0.2) + 4, (m.hy || h * 0.8) - 22, 58, "bone4", Math.min(1, m.white / 12), 0.8); // where it lands, never the whole window
    else if (m.white > 0) fade(ctx, m.whiteKey, Math.min(0.75, m.white / 14), w, h);
    if (m.dark > 0 && m.shut) curtain(ctx, "#120d2b", m.dark, Math.round(h * 0.6), w, h); else if (m.dark > 0) fade(ctx, "#120d2b", m.dark, w, h);
  }

  // The hour and the weather you were walking in come in with you: this is the light on the ground and
  // what's falling behind everybody. What falls in front of them is drawn last (see front).
  air(m, tick, at) {
    const s = m.sky;
    if (!s || s.drawn) return;
    const { ctx, w, h } = this;
    const tint = HOUR[s.under ? "under" : s.hour];
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(-8, -8, w + 16, h + 16); }
    if (s.weather === "rain") { ctx.fillStyle = "rgba(28,40,84,.24)"; ctx.fillRect(-8, -8, w + 16, h + 16); this.fall(tick, 0.55, at); }
    if (s.weather === "fog") { this.mist(m, tick, at.floor - 34, 0, 0.5); this.mist(m, tick, at.floor + 2, 1, 0.8); this.mist(m, tick, at.line + 6, 2, 1); }
  }

  front(m, tick, at) {
    const s = m.sky;
    if (!s) return;
    const { ctx, w, h } = this;
    // Everybody stands in the same light, only not so much of it that you can't read them.
    const on = !s.under && (OVER[s.hour] || (s.weather === "rain" ? "#dce4f2" : null));
    if (!s.drawn && (on || s.dark)) { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = s.dark ? "#b8bce4" : on; ctx.fillRect(-8, -8, w + 16, h + 16); ctx.globalCompositeOperation = "source-over"; }
    if (s.weather === "rain") this.fall(tick + 40, 1, at);
    const { D } = this, z = 1 / D;
    if (s.weather === "snow") for (let n = 0; n < w / 3; n += 1) { const v = 0.35 + ((n * 7) % 10) / 14; this.bead((((n * 53 + tick * v * 0.4 + Math.sin(tick / 30 + n) * 6) % w) + w) % w, (n * 37 + tick * v) % h, v > 0.95 ? 5 : v > 0.8 ? 3 : v > 0.55 ? 2 : 1, v > 0.6 ? "bone4" : "ice4"); }
    if (s.weather === "wind") for (let n = 0; n < w / 7; n += 1) { // a streak that's thick at the front and dots at the back
      const v = 3 + ((n * 7) % 10) / 4, x = ((n * 61 + tick * v) % (w + 40)) - 20, y = ((n * 43) % h) + Math.sin(tick / 9 + n) * 3, long = (8 + (n % 5) * 4) * D;
      ctx.fillStyle = col(m.area === "desert" ? "floor4" : "bone4"); for (let i = 0; i < long; i += 1) if (1 - i / long > (bayer(i, n * 5) + 0.5) / 16) ctx.fillRect(x - i * z, y + Math.sin(i / 9 + n) * 0.6, z, z);
    }
  }

  // Rain, in slanted strokes a dot wide, the far ones thinner, and a ring where each one lands.
  fall(tick, k, at) {
    const { ctx, w, h, D } = this, z = 1 / D;
    for (let n = 0; n < (w * k) / 2.4; n += 1) {
      const v = 6 + ((n * 7) % 10) / 3, near = k === 1 && n % 4 === 0, long = Math.round((near ? 9 : 5 + (n % 3)) * D);
      const y = ((n * 71 + tick * v) % (h + 20)) - 10, x = (((n * 47 - tick * v * 0.25) % w) + w) % w;
      for (const c of [0, 1]) { ctx.fillStyle = col(c ? (k < 1 ? "blue3" : "ice3") : near ? "bone4" : k < 1 ? "ice2" : "ice4"); for (let j = 0; j < long; j += 1) if ((j < long * 0.35) === !c && (c ? 1 - j / long : 1) > (bayer(j, n) + 0.5) / 16) ctx.fillRect(x + j * 0.27 * z, y - j * z, z, z); }
    }
    for (let n = 0; n < (w * k) / 9; n += 1) {
      const T = tick + n * 11, u = (T % 18) / 18, c = Math.floor(T / 18) + n * 13, x = (c * 97) % w, y = at.floor + ((c * 57) % Math.max(1, h - at.floor)), R = (1 + u * 5) * D;
      ctx.fillStyle = col(k < 1 ? "ice2" : "ice4"); for (let i = 0; i < 18; i += 1) if (1.05 - u > (bayer(i, c) + 0.5) / 16) ctx.fillRect(x + Math.cos(i * 0.35) * R * z, y + Math.sin(i * 0.35) * R * 0.34 * z, z, z);
      if (u < 0.3) { ctx.fillStyle = col("bone4"); ctx.fillRect(x - 2 * z, y - (3 + u * 12) * z, z, z); ctx.fillRect(x + 2 * z, y - (2 + u * 16) * z, z, z); }
    }
  }

  // Fog: low patches with gaps between them, in two greys of the place itself, drifting along behind everybody's legs.
  // A patch is whole in the middle and comes apart in a few dots at its edge. Nothing of it is ever as light as they are.
  mist(m, tick, y, row, k) {
    const { ctx, w, D } = this, far = row === 0, s = m.sky || {}, dim = s.dark || ["night", "gloom", "deep", "dusk"].includes(s.hour);
    const two = dim ? ["#3d4b60", "#566680"] : m.area === "forest" ? ["#44746a", "#6c9a8a"] : ["#7789a0", "#a0b0c0"], key = `mist${two[0]}${row}`; this.boards = this.boards || new Map();
    if (!this.boards.has(key)) this.boards.set(key, [0, 1, 2].map((n) => { const W = 150 + n * 46, H = far ? 26 : 30 + n * 5; return pixels(W, H, (i, j) => { const u = (i / W) * 2 - 1, v = j / H, up = 0.34 + (Math.sin(i / 19 + n * 2.3 + row) * 0.5 + Math.sin(i / 8.3 + n + row * 3) * 0.24) * 0.3, e = Math.min((1 - Math.abs(u)) * 2.4, (v - up * (0.5 + u * u)) * 4.2, (1 - v) * 3.4 + Math.sin(i / 13 + n) * 0.3), b = (bayer(i, j) + 0.5) / 16; return e < b * 0.7 ? null : col(v < up + 0.2 + b * 0.12 ? two[1] : two[0]); }); }));
    const all = this.boards.get(key), W = w * D + 420; ctx.save(); ctx.globalAlpha = 0.34 * k + 0.12;
    for (let n = 0; n < Math.ceil(W / 230); n += 1) { const c = all[(n + row) % 3], X = Math.round((((n * 230 + row * 97 + tick * (0.1 + row * 0.06)) % W) + W) % W) - 210; ctx.stamp(c, 0, 0, c.width, c.height, 0, 0, X, Math.round(y * D) - c.height + ((n * 7) % 3) * 4); }
    ctx.restore();
  }

  // The tide: see-through in a check at the top, thick at the bottom, with the light running about on it.
  tide(m, tick, at) {
    const { ctx, w, h, D } = this, z = 1 / D;
    const up = Math.min(1, m.water / 5);
    m.level = (m.level || 0) + (up - (m.level || 0)) * 0.05;
    const y0 = Math.round((h - m.level * (h - at.floor) * 0.9) * D) / D, deep = h - y0;
    const top = (x) => Math.sin(x / 15 + tick / 14) * 2 + Math.sin(x / 6 - tick / 9);
    for (let j = 0; j < 8; j += 1) fill(ctx, j < 3 ? "teal2" : j < 6 ? "teal1" : "teal0", 6 + j * 1.1, -8, y0 + 2 + (j * deep) / 8, w + 16, deep / 8 + z);
    // The light on it and the foam along the top, all on one sheet, from a little over the line down.
    const W = this.canvas.width, from = Math.max(0, Math.round((y0 - 5) * D)), H = this.canvas.height - from; if (H <= 0) return;
    if (!this.wave || this.wave.width !== W || this.wave.height < H) { const c = this.wave = make(W, this.canvas.height); c.pen = c.getContext("2d"); c.img = c.pen.createImageData(W, c.height); c.px = new Uint32Array(c.img.data.buffer); }
    const { px, pen, img } = this.wave, [ice4, ice3, teal, bone] = ["ice4", "ice3", "teal2", "bone4"].map(ink); px.fill(0, 0, W * H);
    const dot = (X, Y, k) => { if (X >= 0 && X < W && Y >= from && Y < from + H) px[(Y - from) * W + X] = k; };
    for (let n = 0; n < (w * deep) / 260; n += 1) { const y = y0 + 4 + ((n * 37) % 97) / 97 * (deep - 4), long = (5 + (n % 5) * 3) * (0.6 + (y - y0) / deep), x = ((n * 53 + Math.sin(tick / 22 + n) * 9 + tick * 0.15) % (w + 20)) - 10, v = 0.5 + 0.5 * Math.sin(tick / 12 + n * 1.7); if (v > 0.35) { const k = v > 0.8 ? ice4 : ice3, X = Math.round(x * D), Y = Math.round(y * D); for (let i = 0; i < long * D; i += 1) if (Math.sin((i / (long * D)) * Math.PI) * v * 1.2 > (bayer(i, n) + 0.5) / 16) dot(X + i, Y, k); } }
    const thick = Math.round(4 * D);
    for (let i = -8 * D; i < (w + 8) * D; i += 1) { const x = i * z, X = Math.round(i), Y = Math.round((y0 + top(x)) * D), foam = 1 + Math.round((1 + Math.sin(x / 9 - tick / 17)) * 1.6); if (X < 0 || X >= W) continue; if ((i & 1) === 0) for (let j = 0; j < thick; j += 1) dot(X, Y + j, teal); dot(X, Y + foam, ice3); dot(X, Y + foam + 1, ice3); for (let j = 0; j < foam; j += 1) dot(X, Y + j, bone); }
    pen.putImageData(img, 0, 0, 0, 0, W, H); ctx.stamp(this.wave, 0, 0, W, H, 0, 0, 0, from);
  }

  foe(m, f, i, at, tick) {
    const { ctx } = this;
    const [ax, wy] = at.foes[Math.min(i, at.foes.length - 1)]; const bx = f.heap ? f.heap.x - 24 : ax; // he stands in front of what's left of it
    f.stood = f.stood === undefined ? wy : f.stood + (wy - f.stood) * 0.2;
    const by = Math.round(f.stood);
    if (f.fine !== this.D) { f.fine = this.D; f.tall = 0; }
    if (f.shown === undefined) f.shown = bx;
    f.shown += (bx - f.shown) * 0.2;
    const x0 = f.shown;
    f.x = Math.round(x0);
    f.y = by;
    if (f.id === "becalyn" && f.dying && f.gone > 0.45) one(ctx, { kind: "foe", id: "becalyn", act: "grow", t: 60, alpha: Math.min(1, (f.gone - 0.45) * 3) }, f.x || at.foes[i][0], f.y || at.foes[i][1]); // and there she is
    if (f.gone >= 1) return;
    const a = f.anim;
    const ms = a ? a.age * 16.67 : 0;
    let act = a ? a.act : f.asleep ? "sleep" : f.up ? "up" : f.coat ? (f.coat === "lit" ? "open" : "dark") : f.guard && OWN.has(f.id) ? "wind" : "idle"; // shut tight, it's its own shield
    if (f.id === "becalyn" && act === "idle") act = f.stage === 1 ? "fold" : f.front === "her" ? "shut" : f.stage === 3 ? "pull" : "idle"; // arms round herself, all of them loose, and somebody pulling back
    let push = 0;
    const deep = f.up && f.id === "eel"; // down in the sand, not up in the air
    let lift = deep ? 0 : f.up ? -16 - Math.sin(tick / 16 + i) * 3 : 0;
    if (a) {
      const u = Math.min(1, ms / (a.long || 1));
      const far = Math.min(0, at.hero[0] + 20 + body("foe", drawnAs(f)).l * 0.7 - x0) * (HEAVY[f.id] ?? 1), down = (at.hero[1] - by) * (HEAVY[f.id] ?? 1); // across the gap, at whoever's in front
      if (act === "wind") { const v = Math.max(0, Math.min(1, (a.age - 6) / 5)); push = 6 * Math.min(1, a.age / 5) * (1 - v) + far * 0.55 * v * v; lift += down * 0.55 * v * v; }
      if (act === "attack") { const go = (1 - Math.max(0, (u - 0.38) / 0.62) ** 1.6) * (u < 0.1 ? 0.6 + 4 * u : 1); push = far * go; lift += down * go - 6 * Math.sin(Math.min(1, u * 1.4) * Math.PI); }
      if (act === "hurt") push = 13 * (1 - u) ** 2 * (HEAVY[f.id] ? 0.4 : 1) + (u < 0.4 && (tick >> 1) % 2 ? 1 : 0);
      if (act === "ult") push = -10 * Math.sin(u * Math.PI);
      if (f.up) lift *= act === "attack" ? 0.3 : 1;
    }
    const reels = f.stun && !f.solid && does(drawnAs(f), "dizzy"); // some of them have a drawing for it
    if (f.stun || f.solid) act = reels ? "dizzy" : "idle";
    const still = (f.stun || f.solid) && !reels;
    const mine = m.ult && m.ult.id === f.id && !f.gone ? m.ult.age / m.ult.for : -1; let held = -1;
    if (mine >= 0 && f.id === "umber") { held = mine < 0.12 ? 0 : mine < 0.5 ? 1 + ((tick >> 3) & 1) : mine < 0.88 ? 3 : 0; act = "ult"; push = 0; }
    if (mine >= 0 && f.id === "pondman") { const go = Math.min(1, Math.max(0, (mine - 0.05) / 0.15)), land = Math.min(1, Math.max(0, (mine - 0.86) / 0.1)); lift -= (go ** 1.6 - land ** 2 * (go ? 1 : 0)) * (by + 40); } // up and out of the picture, and back when it's done
    const sway = still || a ? 0 : Math.round(Math.sin(tick / 26 + i * 1.7) * 0.8);
    // With a card up: whoever it can hit has a thin edge, whoever it will hit has a thick one and hops, and the rest step back.
    const will = !f.dying && !(f.climb < 1) && !(f.id === "becalyn" && !(f.grow >= 1)) && (m.pick === "all" ? !f.gentle : m.pick === "one" && m.target === f.uid);
    const can = !f.dying && !(f.climb < 1) && m.pick === "one";
    if (will && !m.calm) lift -= Math.abs(Math.sin(tick / 10)) * 3;
    this.facing(x0, false, ["foe", drawnAs(f)], by, act === "attack");
    const clock = held >= 0 ? held * 111 + 8 : a && !reels ? ms : still ? 0 : tick * 16.67 + i * 400;
    if (!f.gone && !(f.grow < 1) && !(f.climb < 1) && lift > -70) this.under("foe", { now: [act, clock], flat: deep }, drawnAs(f), x0 + push, by, Math.max(0, -lift));
    if (will || can) {
      const e = 1 / this.D, n = will ? 2 * e : e; // in the picture's own dots
      const o = { kind: "foe", id: drawnAs(f), act, t: clock, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.type, state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone, tint: "bone4", alpha: will ? 1 : 0.75 };
      for (const [dx, dy] of will ? [[n, 0], [-n, 0], [0, n], [0, -n], [e, e], [-e, e], [e, -e], [-e, -e]] : [[n, 0], [-n, 0], [0, n], [0, -n]]) one(ctx, o, x0 + push + sway + dx, by + lift + dy);
    }
    const body$ = { kind: "foe", id: drawnAs(f), act, t: clock, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.type, state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat } };
    // It starts out her size.
    if (f.id === "becalyn" && !(f.grow >= 1)) {
      const was = f.grow || 0; f.grow = m.calm || f.hp < f.max ? 1 : Math.min(1, was + 1 / 170);
      if (f.grow < 1) {
        const n = f.grow < 0.2 ? 0 : Math.min(11, Math.floor((f.grow - 0.2) / 0.8 * 12)); // a moment to see who it is
        if (n > 2 && tick % 5 === 0) m.shake = Math.max(m.shake || 0, 2 + n * 0.7);
        const tall = one(ctx, { ...body$, act: "grow", t: (n + 0.5) * (1000 / 7) }, x0, by); f.tall = f.tall || body("foe", f.id).tall || tall; f.top = by - f.tall; f.mid = by - f.tall / 2;
        return;
      }
    }
    // The biggest robot doesn't blow away in dots. It cracks, its head goes, and it falls open in a cloud of dust.
    if (f.id === "firstwarden" && f.gone) {
      const left = Math.max(0, 1 - (f.gone - 0.8) / 0.2); if (left < 1) { wreck(ctx, x0, by, false); wreck(ctx, x0, by, true); }
      const page = left < 1 ? this.spare(0) : ctx; one(page, { ...body$, act: "fall", t: Math.min(1390, (f.gone / 0.8) * 1400) }, x0, by);
      if (left < 1) { page.globalCompositeOperation = "destination-out"; fill(page, "ink", 16 - left * 16, 0, 0, this.w, this.h); page.globalCompositeOperation = "source-over"; ctx.drawImage(page.canvas, 0, 0); }
      return;
    }
    // Out of what's left of it. The hat first, then a look round, then up and over the side.
    if (f.climb < 1) {
      const u = f.climb; const high = f.tall || TALL(f.id); const part = (a, b) => { const v = Math.max(0, Math.min(1, (u - a) / (b - a))); return v * v * (3 - 2 * v); };
      const up = 0.24 * part(0.06, 0.14) + 0.3 * part(0.3, 0.4) + 0.2 * part(0.56, 0.64); const over = part(0.7, 0.86); const hop = over > 0; const out = over > 0.3; // behind the front of it till he's well up
      wreck(ctx, f.heap.x, by, false);
      const x = f.heap.x + (x0 - f.heap.x) * over; const y = by + Math.round((hop ? 0.26 * (1 - over) : 1 - up) * high - Math.sin(over * Math.PI) * 34);
      if (out) wreck(ctx, f.heap.x, by, true);
      ctx.save(); if (!out) { ctx.beginPath(); ctx.rect(0, 0, this.w, by - 13); ctx.clip(); }
      const pose$ = u > 0.88 ? ["trick", ((u - 0.88) / 0.12) * 370] : ["climb", (hop ? 2.5 : u > 0.44 && u < 0.7 ? 1.5 : 0.5) * (1000 / 6)];
      one(ctx, { ...body$, act: pose$[0], t: pose$[1] }, x + (u > 0.16 && u < 0.26 ? Math.round(Math.sin(u * 160)) : 0), y);
      ctx.restore(); if (!out) wreck(ctx, f.heap.x, by, true);
      f.tall = high; f.top = by - high; f.mid = by - high / 2;
      return;
    }
    if (f.heap) { wreck(ctx, f.heap.x, by, false); wreck(ctx, f.heap.x, by, true); }
    if (f.gone) { this.crumble(f, body$, x0 + push + sway, by + lift, f.tall || TALL(f.id), f.dying ? f.type : null); return; }
    if (f.guard && !OWN.has(f.id)) { const H = Math.min(17, Math.max(11, Math.round((f.tall || 40) * 0.3))); this.board(x0 - Math.round(body("foe", drawnAs(f)).l * 0.96) - Math.round(H * 0.45), by + lift - H - (m.many ? 17 : 4), H, tick); } // held out on your side, half behind them, low enough to leave the face
    const glass = f.id === "mirror"; // the frame stays put, it's you that steps out
    if (a && a.act === "hurt" && a.age < 10 && !flat(a, tick)) this.sore(body$, x0 + push + sway, by + lift);
    const tall = one(ctx, body$, x0 + (glass && a && act === "attack" ? 0 : push + sway), by + lift);
    if (!f.up && lift > -1 && Math.abs(push) < 6) this.tuck("foe", f, drawnAs(f), x0, by);
    if (glass && act === "attack" && Math.abs(push) > 5) this.inside(m, x0, by, push, tick); // out of the frame, wearing your face
    this.coat(f, body$, x0 + push + sway, by + lift, f.tall || tall, tick);
    if (a && act === "attack" && SENDS[f.id]) this.sent(f, x0 + push, by, a.age / 9, tick);
    this.flash(m, body$, x0 + push + sway, by + lift, f.tall || tall);
    if (can && !will) one(ctx, { kind: "foe", id: drawnAs(f), act, t: clock, blink: (tick + i * 70) % 190 < 6, type: f.type, state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone, tint: "ink", alpha: 0.35 }, x0 + push + sway, by + lift);
    if (flat(a, tick)) one(ctx, { kind: "foe", id: drawnAs(f), act, t: ms, mad: f.raging, type: f.type, tint: f.tint || (this.pale(x0) ? "red3" : "bone4") }, x0 + push + sway, by + lift); // white wouldn't show against a mist
    const S = SPOTS[f.id]; if (S && mine >= 0) for (const k of Object.keys(S)) { const [p, q] = S[k][Math.max(0, held) % S[k].length]; f[k] = [Math.round(x0 + push + sway) + p / this.D, Math.round(by + lift) + q / this.D]; }
    f.tall = f.tall || body("foe", f.id).tall || tall;
    f.top = by + lift - (deep && !a ? Math.round(f.tall * 0.34) : f.tall);
    f.mid = by + lift - Math.round(f.tall * (deep && !a ? 0.12 : 0.5));
    if (m.lit && f.type === "dark") for (let n = 0; n < 10; n += 1) { const z = n * 0.63 + tick / 40; this.bead(x0 + Math.cos(z) * 34, f.mid + Math.sin(z) * f.tall * 0.55, n % 2 ? 5 : 4, n % 2 ? "glow4" : "gold4"); }
    if (f.solid) this.block(f, x0, by + lift);
    if (!f.gone) this.ills(f, x0, by + lift, f.tall, tick);
    if (f.asleep && tick % 70 < 60) for (let n = 0; n < 2; n += 1) { const u = ((tick + n * 35) % 70) / 70; this.word("z", x0 + 14 + u * 16, f.top + 6 - u * 16); }
    if (f.charge > 0) for (let n = 0; n < 26; n += 1) { const u = ((tick * 1.4 + n * 17) % 64) / 64; const z = n * 2.4 + tick / 90; const r = (1 - u) * 78 + 6; const c = hue(f.type); for (let j = 3; j > 0; j -= 1) this.bead(x0 + Math.cos(z - j * 0.04) * (r + j * 2), f.mid + Math.sin(z - j * 0.04) * (r + j * 2) * 0.8, 1, c[2]); this.bead(x0 + Math.cos(z) * r, f.mid + Math.sin(z) * r * 0.8, u > 0.6 ? 7 : u > 0.3 ? 5 : 3, c[n % 3 ? 1 : 0]); }
    for (let n = 0; n < (f.eaten || 0) && n < 4; n += 1) { const z = tick / 30 + n * 1.6; this.bead(x0 + Math.cos(z) * 8, f.mid + Math.sin(z) * 5, 5, "gold4"); }
  }

  // Whoever's looking into the mirror, the wrong way round and a bit too pleased about it.
  inside(m, x0, by, out, tick) {
    const { ctx } = this;
    const [x, y] = [Math.round(x0), by - 43];
    ctx.save();
    if (Math.abs(out) < 6) { ctx.beginPath(); for (let j = -27; j <= 27; j += 1) { const w = Math.round(14 * Math.sqrt(1 - (j / 28) ** 2)); ctx.rect(x - w, y + j, w * 2, 1); } ctx.clip(); }
    ctx.translate(x + Math.round(out), 0);
    ctx.scale(-1, 1);
    const who = { kind: "hero", id: "hero", who: m.who, gear: m.gear, neck: m.neck, act: Math.abs(out) < 6 ? "idle" : "swing", t: Math.abs(out) < 6 ? tick * 16.67 : 160, tint: "glass" };
    one(ctx, who, 0, by - (Math.abs(out) < 6 ? 14 : 4));
    ctx.restore();
    if (Math.abs(out) < 6) for (const [i, j, n] of [[-8, -14, 5], [-6, -17, 7], [6, 8, 4]]) for (let k = 0; k < n; k += 1) this.rect(x + i + (k >> 1), y + j - k, 1, 1, "bone4");
  }

  // The shield it's behind, if it's behind one.
  board(x, y, h, tick) {
    const { ctx, D } = this, H = Math.round(h * D), W = Math.round(H * 0.8), L = this.held || this.lamp, key = `${W},${H},${L.key}`;
    const seen = new Map(), here = (k) => { if (!seen.has(k)) { const v = LIT[IDX[k]]; seen.set(k, `rgb(${near([v & 255, (v >> 8) & 255, (v >> 16) & 255].map((n, i) => Math.min(255, n * L.tint[i])))})`); } return seen.get(k); };
    this.boards = this.boards || new Map();
    if (!this.boards.has(key)) { // planks with an iron rim, studs, and a boss in the middle that's seen some use
      const c = make(W + 2, H + 2), x$ = c.getContext("2d"), wide = (v) => (v < 0.42 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.42) / 0.58) ** 2))) * (W / 2), rim = Math.max(3, Math.round(W * 0.09));
      const edge = (i, j) => { const v = j / H, half = wide(v), side = half - Math.abs(i - W / 2), below = v > 0.42 ? (H * 0.42 + Math.sqrt(Math.max(0, 1 - ((i - W / 2) / (W / 2)) ** 2)) * H * 0.58 - j) * 0.8 : 99; return Math.min(side, j, below); };
      for (let j = 0; j <= H; j += 1) for (let i = 0; i <= W; i += 1) {
        const e = edge(i, j); if (e < 0) continue;
        const b = (bayer(i, j) + 0.5) / 16, lit = 0.62 - (i / W - 0.4) * 0.5 - (j / H - 0.4) * 0.42 + (grain(i, j, 3) - 0.5) * 0.16, pick = (K, v) => K[Math.max(0, Math.min(K.length - 1, Math.floor((v + (b - 0.5) * 0.24) * K.length)))];
        const d = Math.hypot(i - W / 2, (j - H * 0.42) * 1.02) / (W * 0.17), stud = e > rim * 0.3 && e < rim * 0.95 && (Math.floor((i + j * 1.3) / (W * 0.2)) + 9) % 2 === 0 && Math.abs(((i + j * 1.3) % (W * 0.2)) - W * 0.1) < 1.6;
        let k;
        if (e < 1.2) k = "ink"; else if (d < 1) k = d > 0.86 ? "steel0" : pick(["steel1", "steel2", "steel3", "steel4"], lit + 0.36 - Math.hypot(i - W * 0.46, j - H * 0.39) / (W * 0.34)); else if (e < rim) k = stud ? "steel4" : pick(["steel0", "steel1", "steel2", "steel3"], lit + (e < 2.4 ? 0.2 : 0)); else if (e < rim + 1.2) k = "bark0";
        else { const plank = Math.floor(i / (W * 0.21)), seam = i % Math.round(W * 0.21) === 0; k = seam ? "bark0" : pick(["bark1", "bark2", "bark3", "copper3"], lit * 0.9 + (grain(plank, 1, 4) - 0.5) * 0.24 + (grain(i, j >> 3, 9) - 0.5) * 0.3); if (d < 1.5 && i > W / 2 && j > H * 0.42 && b < 0.5) k = "bark0"; }
        x$.fillStyle = here(k); x$.fillRect(i, j, 1, 1);
      }
      c.dots = true; if (this.boards.size > 20) this.boards.clear(); this.boards.set(key, c);
    }
    ctx.stamp(this.boards.get(key), 0, 0, W + 2, H + 2, x, y + Math.sin(tick / 26) * 1.2);
  }


  // You, at the back of your own side. What lands on you lands here.
  // He's read the light out of you: your own outline, as dark as he is, and a thin violet edge round it.
  shadowed(m, tick, t) {
    const v = Math.min(1, Math.max(0, (t - 0.42) * 9)) * Math.min(1, Math.max(0, (0.9 - t) * 9)); if (!v) return;
    const a = m.anim, o = { kind: "hero", id: "hero", who: m.who, gear: m.gear, act: a ? a.act : "idle", t: a ? a.age * 16.67 : 0 }, e = 1 / this.D, [x, y] = m.at.me;
    soft(this.ctx, x, y - m.tall * 0.5, 46 * v, "#b060f0", 0.42 * v, 1.1); const page = this.spare(1);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) one(page, { ...o, tint: "ink" }, x + dx * e, y + dy * e);
    page.globalCompositeOperation = "source-in"; page.fillStyle = "#b060f0"; page.fillRect(0, 0, this.w, this.h); page.globalCompositeOperation = "source-over";
    one(page, { ...o, tint: "ink" }, x, y); if (v < 1) { page.globalCompositeOperation = "destination-out"; fill(page, "ink", 16 - v * 16, 0, 0, this.w, this.h); page.globalCompositeOperation = "source-over"; } this.ctx.drawImage(page.canvas, 0, 0);
  }

  you(m, tick) {
    const { w, h } = this;
    const [x, y] = m.at.me;
    const tall = body("hero", "hero", m.who).tall;
    const a = m.anim;
    const ms = a ? a.age * 16.67 : 0;
    const u = a ? Math.min(1, ms / (a.long || 1)) : 0;
    let [push, up] = [0, 0];
    if (a && a.act === "hurt") push = -12 * (1 - u) ** 2;
    if (a && (a.act === "cast" || a.act === "guard")) push = 3 * Math.sin(u * Math.PI);
    if (a && a.act === "swing") { // over there, hit them, and back
      const d = m.dash || { x: x + 9, y }, go = (v, p, q) => { const n = Math.max(0, Math.min(1, (v - p) / (q - p))); return n * n * (3 - 2 * n); }, n = go(ms, 45, 165) * (1 - go(ms, 300, 470)) * (m.calm ? 0.2 : 1);
      push = Math.max(9, d.x - x) * n; up = (d.y - y) * n - Math.sin(go(ms, 45, 165) * Math.PI) * 7 - Math.sin(go(ms, 300, 470) * Math.PI) * 9;
    }
    m.hx = x; m.hy = y; m.tall = tall;
    const now = [a ? a.act : "idle", a ? ms : tick * 16.67]; this.facing(x, true, ["hero", "hero", m.who], y);
    this.under("hero", { who: m.who, gear: m.gear, now }, "hero", x + push, y + Math.max(0, up), Math.max(0, -up));
    if (a && a.act === "hurt" && a.age < 10 && !flat(a, tick)) this.sore({ kind: "hero", id: "hero", who: m.who, gear: m.gear, act: now[0], t: now[1] }, x + push, y + up);
    one(this.ctx, { kind: "hero", id: "hero", who: m.who, gear: m.gear, neck: m.neck, act: now[0], t: now[1], blink: tick % 170 < 6, tint: flat(a, tick) ? (this.scene && !this.pale(x) ? "red4" : "red3") : null }, x + push, y + up);
    if (Math.abs(push) < 5) this.tuck("hero", { who: m.who }, "hero", x, y);
    if (m.lit) for (let n = 0; n < 22; n += 1) { const v = ((tick + n * 9) % 46) / 46; this.bead((n * 47) % w + Math.sin(v * 6 + n) * 3, h - v * 40, v < 0.3 ? 5 : v < 0.6 ? 4 : 2, v < 0.3 ? "glow4" : v < 0.6 ? "ember4" : "ember2"); }
    const me = m.me || {};
    for (const [n, k1, k2, up] of [[me.burn, "ember4", "ember2", 1], [me.chill, "ice4", "ice3", 0], [me.shock, "gold4", "purple4", 1], [me.power, "red4", "red3", 1]]) {
      for (let i = 0; i < Math.min(8, n || 0); i += 1) { const v = ((tick + i * 13) % 52) / 52; this.bead(x - 11 + ((i * 7 + (n || 0) * 3) % 22) + Math.sin(v * 7 + i) * 2, up ? y - v * tall : y - tall + v * tall, v < 0.25 ? 5 : v < 0.6 ? 4 : 2, v < 0.5 ? k1 : k2); }
    }
  }

  // From the card you're holding to whoever's getting it.

  pal(o, [x, y], tick, i) {
    if (o.gone >= 1) return;
    const a = o.anim;
    const ms = a ? a.age * 16.67 : 0;
    const u = a ? Math.min(1, ms / (a.long || 1)) : 0;
    let push = a && a.act === "hurt" ? -5 * (1 - u) : 0;
    let drop = a && a.act === "join" ? -Math.abs(Math.cos(u * Math.PI * 1.5)) * 30 * (1 - u) : 0;
    if (a && a.act === "attack") {
      const go = Math.sin(Math.min(1, u * 1.15) * Math.PI);
      const way = a.way || "leap";
      if (way === "leap" || way === "slam") { push = (a.tx - x - 16) * 0.92 * go; drop = (a.ty - y) * 0.92 * go - (way === "slam" ? 34 : 14) * Math.sin(Math.min(1, u * 2) * Math.PI); }
      if (way === "roll") { push = (a.tx - x) * 0.8 * go; drop = (a.ty - y) * 0.8 * go - Math.abs(Math.sin(u * 14)) * 6; }
      if (way === "swoop") { push = (a.tx - x) * 0.85 * go + Math.sin(u * 9) * 8; drop = (a.ty - y) * 0.85 * go; }
      if (way === "throw") { push = -4 * go; drop = -8 * go; }
    }
    o.x = x; o.y = y; this.facing(x, false, ["pal", o.id, null, o.more], y, !!a && a.act === "attack");
    if (!o.gone) this.under("pal", { ...o, now: [a && a.act !== "join" ? a.act : "idle", a ? ms : tick * 16.67 + i * 300] }, o.id, x + push, y + Math.max(0, drop), Math.max(0, -drop));
    if (o.gone) { this.crumble(o, { kind: "pal", id: o.id, more: o.more, act: "idle", t: 0 }, x + push, y + drop, o.tall || 40, null); return; }
    const tall = one(this.ctx, { kind: "pal", id: o.id, more: o.more, act: a && a.act !== "join" ? a.act : "idle", t: a ? ms : tick * 16.67 + i * 300, blink: (tick + i * 50) % 160 < 6, tint: flat(a, tick) ? (this.scene && !this.pale(x) ? "red4" : "red3") : null }, x + push, y + drop);
    if (!a && drop === 0) this.tuck("pal", o, o.id, x, y);
    o.tall = body("pal", o.id, null, o.more).tall || tall;
    o.mid = y - o.tall / 2;
    o.top = y - o.tall;
  }

  ills(f, x, y, tall, tick) {
    if (f.burn) { // real fire: at the feet and up the two sides, so you can always see who's burning, and a little smoke
      const b = body("foe", f.id), wide = Math.min(118, (b.l + b.r) * 0.74), n = Math.min(5, 2 + Math.ceil(f.burn / 5)), size = Math.min(0.78, 0.42 + tall / 420) + Math.min(0.12, f.burn * 0.01);
      for (let k = 0; k < 3; k += 1) { const t = ((tick + k * 31) % 92) / 92; soft(this.ctx, x + (k - 1) * wide * 0.36 + Math.sin(k * 2.4 + t * 3) * 4, y - tall * 0.5 - t * (tall * 0.4 + 16), 4 + t * 6, k % 2 ? "shade3" : "stone1", (1 - t) * 0.42); }
      for (let k = 0; k < n; k += 1) { const u = n === 1 ? 0.5 : k / (n - 1), end = k === 0 || k === n - 1; flame(this.ctx, x - wide / 2 + u * wide, y + (end ? -1 : 3), tick + k * 11, size * (end ? 1.12 : 0.72 + ((k * 5) % 3) * 0.08)); }
      if (f.burn > 5) flame(this.ctx, x + ((tick >> 6) & 1 ? 1 : -1) * wide * 0.44, y - tall * 0.34, tick + 40, size * 0.66);
      for (let k = 0; k < 4; k += 1) { const t = ((tick + k * 17) % 48) / 48; this.bead(x + (k % 2 ? 1 : -1) * wide * (0.3 + t * 0.14), y - 8 - t * (tall * 0.8 + 12), t < 0.4 ? 3 : 2, t < 0.5 ? "ember4" : "ember2"); }
    }
    const { ctx, D } = this, z = 1 / D, b = body("foe", f.id), wide = Math.min(90, (b.l + b.r) * 0.8);
    if (f.chill) for (let n = 0; n < Math.min(12, 4 + f.chill); n += 1) { const t = ((tick + n * 19) % 70) / 70; this.bead(x + (((n * 13) % 60) / 60 - 0.5) * wide + Math.sin(t * 8 + n) * 3, y - tall + t * tall, n % 3 === 0 ? 7 : n % 3 === 1 ? 5 : 3, n % 2 ? "ice3" : "ice4"); }
    if (f.shock && (tick >> 2) % 9 < 4) { // it runs over them: a line that breaks in the middle, and then each half of it
      const s = (tick >> 2) * 7 + (f.uid || 0) * 3; for (let q = 0; q < 2; q += 1) {
        let P = [[x + (grain(s, q, 3) - 0.5) * wide, y - tall * (0.7 + grain(s, q, 4) * 0.3)], [x + (grain(s, q, 5) - 0.5) * wide, y - tall * grain(s, q, 6) * 0.3]];
        for (let d = 0, a = tall * 0.2; d < 4; d += 1, a *= 0.55) P = P.flatMap((p, i) => (i ? [[(P[i - 1][0] + p[0]) / 2 + (grain(i, d, s + q) - 0.5) * a * 2, (P[i - 1][1] + p[1]) / 2 + (grain(d, i, s + q) - 0.5) * a], p] : [p]));
        for (const [c, o] of [["purple3", 1], ["gold4", 0]]) { ctx.fillStyle = col(c); for (let i = 1; i < P.length; i += 1) { const [[a, e], [g, h]] = [P[i - 1], P[i]], n = Math.max(1, Math.ceil(Math.max(Math.abs(g - a), Math.abs(h - e)) * D)); for (let k = 0; k < n; k += 1) ctx.fillRect(a + ((g - a) * k) / n - o * z, e + ((h - e) * k) / n - o * z, (1 + o * 2) * z, (1 + o * 2) * z); } }
      }
    }
    if (f.stun) for (let n = 0; n < 5; n += 1) { const q = tick / 14 + n * 1.257; this.bead(x + Math.cos(q) * Math.min(34, 12 + wide * 0.3), y - tall - 3 + Math.sin(q) * 5, Math.sin(q) > 0 ? 9 : 5, "gold4"); }
    if (f.thorns) for (let n = 0; n < Math.min(11, f.thorns + 3); n += 1) { // brambles round their feet, curling out
      const way = n % 2 ? 1 : -1, x0 = x + way * wide * (0.2 + ((n * 7) % 10) / 24), long = (16 + ((n * 5) % 7) * 2) * D; for (const back of [1, 0]) for (let i = 0; i < long; i += 1) { const v = i / long, a = v * 1.5 + n * 0.3, X = x0 + way * (Math.sin(a) * v * 14 + v * 4), Y = y - Math.sin(v * 2.5) * (9 + (n % 3) * 4), r = Math.max(1, Math.round((1 - v) * 1.7 * D)); if (back) { ctx.fillStyle = col("leaf0"); ctx.fillRect(X - z, Y - z, (r + 2) * z, (r + 2) * z); continue; } ctx.fillStyle = col(i & 1 ? "leaf2" : "leaf3"); ctx.fillRect(X, Y, r * z, r * z); if (i % Math.round(7 * D) === Math.round(3 * D)) { ctx.fillStyle = col("red3"); ctx.fillRect(X, Y - 3 * z, z, 3 * z); ctx.fillStyle = col("bone4"); ctx.fillRect(X, Y - 4 * z, z, z); } }
    }
  }

  // Two spare pages, the size of the picture, for cutting shapes out of.
  spare(n) {
    this.pages = this.pages || [];
    let c = this.pages[n];
    const [W, H] = [this.canvas.width, this.canvas.height];
    if (!c || c.width !== W || c.height !== H) { c = make(W, H); c.dots = true; this.pages[n] = c; c.pen = dense(c.getContext("2d", { willReadFrequently: n === 0 }), this.D); }
    const x = c.pen;
    x.D = this.D; x.home();
    x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, this.w + 1, this.h + 1);
    return x;
  }

  // Dots of a colour laid over somebody and nothing else: how(v) is how many in
  // sixteen, v being 0 at the feet and 1 at the top of the head.
  over$(o, x, y, tall, k, how) {
    const mask = this.spare(0); const page = this.spare(1);
    one(mask, { ...o, tint: "bone4" }, x, y);
    const top = Math.floor((y - tall) / 4) * 4, b = reach(o), D = this.D, W = page.canvas.width, l = b ? Math.max(0, Math.round(x * D) - b[0] - 3) : 0, r = b ? Math.min(W, Math.round(x * D) + b[1] + 3) : W, H = page.canvas.height; // no further to the sides than their own drawing goes
    if (r <= l) return;
    for (let j = top - 8; j < y + 8; j += 4) fill(page, k, how(Math.max(0, Math.min(1, (y - j - 2) / tall))), l / D, j, (r - l) / D, 4);
    page.save(); page.own.beginPath(); page.own.rect(l, 0, r - l, H); page.own.clip();
    page.globalCompositeOperation = "destination-in";
    page.own.drawImage(mask.canvas, l, 0, r - l, H, l, 0, r - l, H);
    page.restore();
    this.ctx.stamp(page.canvas, l, 0, r - l, H, 0, 0, l, 0);
  }

  // What's on them shows on them: frost creeping up from the feet, a glow where they're burning.
  coat(f, o, x, y, tall, tick) {
    if (f.solid) { this.over$(o, x, y, tall, "ice2", () => 5); this.over$(o, x, y, tall, "ice4", (v) => (v > 0.8 ? 4 : 1)); return; }
    if (f.chill) { const up = Math.min(1, 0.16 + f.chill * 0.09); this.over$(o, x, y, tall, "ice3", (v) => (up - v) * 22 + 1); if (f.chill > 2) this.over$(o, x, y, tall, "ice4", (v) => (up * 0.45 - v) * 18); }
    if (f.burn) this.over$(o, x, y, tall, "ember2", (v) => (0.13 - v) * 60 + Math.sin(tick / 9) * 1.4);
  }

  // Frozen through: a block of ice with them in it.
  block(f, x, y) {
    const b = body("foe", f.id); const { ctx } = this;
    const [l, t, wide, high] = [Math.round(x - b.l * 0.86 - 4), Math.round(f.top - 4), Math.round((b.l + b.r) * 0.86 + 8), Math.round(f.tall + 7)];
    const { D } = this, [W, H] = [Math.round(wide * D), Math.round(high * D)], key = `ice${W},${H}`;
    this.boards = this.boards || new Map();
    if (!this.boards.has(key)) { // cut corners, a lit face and a dark one, cracks and bubbles in it, and you can see who's inside
      const c = make(W, H), x$ = c.getContext("2d"), cut = Math.round(Math.min(W, H) * 0.09), side = Math.round(W * 0.16), lid = Math.round(H * 0.07);
      for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
        const e = Math.min(i, j, W - 1 - i, H - 1 - j, i + j - cut, W - 1 - i + j - cut * 1.6, W - 1 - i + H - 1 - j - cut); if (e < 0) continue;
        const b = (bayer(i, j) + 0.5) / 16, streak = Math.abs(((i * 1.2 + j) % (W * 1.1)) - W * 0.2) < W * 0.026 || Math.abs(((i * 1.2 + j) % (W * 1.1)) - W * 0.27) < W * 0.008, crack = Math.abs(Math.sin(i / 17 + Math.sin(j / 9) * 1.1) * 26 + (j - H * 0.6)) < 0.9 && i > W * 0.3 && i < W * 0.75, low = j / H; let k = null;
        if (e < 1.2) k = i + j < (W + H) * 0.55 ? "bone4" : "ice1"; else if (e < 3) k = i + j < (W + H) * 0.5 ? "ice4" : "ice2";
        else if (crack) k = "bone4"; else if (j < lid) k = b < 0.62 ? "ice4" : null; else if (i > W - side) k = b < 0.55 + low * 0.2 ? "ice2" : b > 0.94 ? "ice1" : null; else if (streak) k = b < 0.6 ? "bone4" : null;
        else { const v = 0.1 + low * 0.26 + (grain(i >> 2, j >> 2, 6) - 0.5) * 0.2; k = b < v ? (low > 0.75 && b < v * 0.6 ? "ice2" : "ice3") : null; }
        if (!k) continue; x$.fillStyle = col(k); x$.fillRect(i, j, 1, 1);
      }
      c.dots = true; this.boards.set(key, c);
    }
    ctx.stamp(this.boards.get(key), 0, 0, W, H, l, t);
    void y;
  }

  // Falling apart into dots. They go from the top, and what they were made of blows away.
  crumble(f, o, x, y, tall, type) {
    const { ctx } = this;
    const page = this.spare(0);
    one(page, o, x, y);
    if (!f.dust) {
      f.dust = []; f.mid$ = y - tall / 2;
      let d = null;
      const [W, H] = [page.canvas.width, page.canvas.height]; const D = this.D;
      try { d = page.getImageData(0, 0, W, H).data; } catch { /* then without the dust */ }
      if (d) for (let j = 0; j < H; j += 5) for (let i = (j % 2) * 3; i < W; i += 6) { const q = (j * W + i) * 4; if (d[q + 3] > 200 && grain(i, j, 5) < 0.62) f.dust.push([i / D, j / D, `rgb(${d[q]},${d[q + 1]},${d[q + 2]})`, grain(i, j, 6), grain(j, i, 7)]); }
    }
    const g = f.gone;
    const left = (v) => 16 - (g * 1.9 - (1 - v) * 0.8) * 18; // v: 0 at the feet, 1 at the top
    page.globalCompositeOperation = "destination-out";
    for (let j = Math.floor((y - tall) / 4) * 4 - 12; j < y + 12; j += 4) fill(page, "ink", 16 - left(Math.max(0, Math.min(1, (y - j - 2) / tall))), 0, j, this.w, 4);
    ctx.drawImage(page.canvas, 0, 0);
    const ember = type === "fire" ? "ember3" : type === "ice" ? "ice4" : type === "lightning" ? "gold4" : null;
    for (const [i, j, c, a, b] of f.dust) {
      const v = Math.max(0, Math.min(1, (y - j) / tall));
      const u = g * 1.9 - (1 - v) * 0.8 - a * 0.35;
      if (u <= 0 || u >= 0.95) continue;
      const q = u * 26;
      ctx.fillStyle = ember && b > 0.8 ? col(ember) : c;
      const z = (u < 0.25 ? 3 : u < 0.6 ? 2 : 1) / this.D;
      ctx.fillRect(i + q * (0.5 + b) + Math.sin(u * 7 + a * 9) * 3, j - q * (0.5 + a * 1.3), z, z);
    }
  }

  word(t, x, y) { if (t === "z") { this.rect(x, y, 6, 2, "bone4"); this.rect(x + 3, y + 2, 2, 1, "bone4"); this.rect(x + 1, y + 3, 2, 1, "bone4"); this.rect(x, y + 4, 6, 2, "bone4"); } }

  // Damage, in figures you can read across a room.
  number(n) {
    const { ctx, D } = this;
    const step = (n.big ? 2 : n.small ? 0 : 1) + (n.k2 > 1 ? 1 : 0) + (n.age < 3 ? 1 : 0); // a size up as it lands
    const size = (D >= 3 ? [3, 4, 6, 6, 8] : D >= 2 ? [2, 3, 4, 6, 6] : [1, 2, 3, 3, 4])[step]; // dots to each of the figures' own
    const key = `${n.text}|${n.k}|${size}`;
    this.nums = this.nums || new Map();
    if (!this.nums.has(key)) { if (this.nums.size > 200) this.nums.clear(); this.nums.set(key, figures(String(n.text), n.k, size)); }
    const s = this.nums.get(key);
    const y = n.y - Math.min(20, n.age * 1.1) + Math.max(0, n.age - 24) * 0.4;
    ctx.globalAlpha = n.age > n.for - 10 ? Math.max(0, (n.for - n.age) / 10) : 1;
    const x = Math.max(2, Math.min(this.w - s.width / D - 2, n.x - s.width / D / 2));
    ctx.drawImage(s, x + (n.big && n.age < 10 ? Math.sin(n.age * 1.7) * 2 : 0), y);
    ctx.globalAlpha = 1;
  }
}
export { long, grain, bayer };
