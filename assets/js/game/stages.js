/*
  The Long Road to Dawnspire: where a fight happens, in the map's own hand.
  Each place is a piece of map, seen from the same side as always: the
  thick of it along the back, something standing in front of that, and
  clear ground to fight on. The map's own painter draws it, so a fight
  looks like the spot you were walking through.
*/

import { MapView, PAD } from "./mapview.js?v=k3";
import { floor } from "./road.js?v=k3";
import { STAGE } from "./backs.js?v=k3";
import { bayer } from "./places.js?v=k3";

const T = 16;
// A row out of a pattern, however wide it has to be: the middle bit stays in the middle.
const fit = (s, n, fill) => { const cut = Math.max(0, s.length - n) >> 1; s = s.slice(cut, cut + n); const l = (n - s.length) >> 1; return fill.repeat(l) + s + fill.repeat(Math.max(0, n - s.length - l)); };
/*
  back: rows from the horizon up, nearest last. ground: rows from there
  down. Each is [pattern, what carries it on to the sides].
*/
export const STAGES = {
  arches: { look: "forest", way: "arches", area: "forest",
    back: ["#", "#", "#", ["#######..:..#######", "#"], ["##.o###.,:..##..###", "#"], ["#..KKKKK;;;KKKKK..#", "#"], ["o.,K...b;;;..b.K,.o", "."], ["KKKK.,.;;;;;.,.KKKK", "."]],
    ground: [["....,.;;;;;;;.,....", "."], ["......;.;;;;;......", "."], [".......;;;;;.......", "."], ["......;;;;;.;......", "."], [".......;;;;;.......", "."], [".,....;;.;;;;....,.", "."], [".......;;;;;.......", "."], ["......;;;;;;.......", "."]] },
  // The beach: nothing behind you but sea, and one small island that's somebody's.
  shore: { look: "seaside", way: "shore", area: "seaside", life: "bay", seed: "c",
    back: ["~", "~", "~", ["~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~"], ["~~~~~~...~~~~~~~~~~~~~~~~~~", "~"], ["~~~~~~.o.~~~~~~~~~~~~~~~~~~", "~"], ["~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~"]],
    ground: ["w", ["....o.....................o....", "."], ["..,.............,..", "."], ["...................", "."], [".,...............,.", "."], "."] },
  // The sand: red rock either side, and the road going up between.
  dunes: { look: "desert", way: "dunes", area: "desert",
    back: ["#", "#", "#", ["#######..:..#######", "#"], ["##o.###..:..###.o##", "#"], ["#..,.##.::..##..,.#", "#"], ["o.......::.......o.", "."], [".,......::......,..", "."]],
    ground: [["........::.........", "."], ["...,...::......,...", "."], [".......::..........", "."], ["......::...........", "."], [".,....::........,..", "."], ["......::...........", "."]] },
  // The farm: corn at the back, and the road through it.
  barley: { look: "field", way: "barley", area: "field",
    back: ["#", "#", "#", ["#######..:..#######", "#"], ["##o,,,,..:..,,,,o##", "#"], ["#,,,,,,..:..,,,,,,#", ","], [",,,,,,...::..,,,,,,", ","], [",.,,.....::....,.,,", "."]],
    ground: [["........::.........", "."], ["...,...::......,...", "."], [".......::..........", "."], ["......::...........", "."], [".,....::........,..", "."], ["......::...........", "."]] },
  // Under the castle: black water along the back, a bridge over it, barrels nobody's counted.
  vault: { look: "cellars", way: "vault", area: "cellars", still: true, fires: [[-4, -3], [4, -3]],
    back: ["#", "#", "#", ["###################", "#"], ["..o..T.......T..o..", "."], ["~~~~~~~~===~~~~~~~~", "~"], ["~~~~~~~~===~~~~~~~~", "~"]],
    ground: [["...................", "."], ["...................", "."]], put: [["barrel", -7, 2], ["barrel", 6, 1], ["crate", 7, 1]] },
  blue: { look: "cave", way: "cave", area: "cave", still: true,
    back: ["#", "#", ["#######..:..#######", "#"], ["####....::....#####", "#"], ["##o.....::......o##", "#"], ["~~~~~~~====~~~~~~~~", "~"], ["~~~~~~~====~~~~~~~~", "~"]],
    ground: [["...................", "."], [".,...............,.", "."], ["...................", "."]] },
  wall: { look: "ruins", way: "wall", area: "cellars", still: true,
    back: ["#", "#", "#", ["#######..:..#######", "#"], ["##o.KK...:...KK.o##", "#"], ["#...K....:....K...#", "#"], [".........:.........", "."]],
    ground: [["...................", "."], [".,...............,.", "."], ["...................", "."]] },
  hedges: { look: "wick", way: "garden", area: "wick",
    back: ["#", "#", "#", ["#######..:..#######", "#"], [".........:.........", "."], [".........:.........", "."], [".........:.........", "."]],
    ground: [["........::.........", "."], ["........::.........", "."], ["........:..........", "."], ["...................", "."]], put: [["hedge", -9, -3, 4, 1], ["hedge", 5, -3, 4, 1], ["topiary-knight", -4, -2, 2, 1], ["topiary-knight", 3, -2, 2, 1]] },
  // Indoors there's a wall at the back in place of a horizon, with the way on in the middle of it.
  great: { look: "halls", way: "great", area: "halls", inside: true, side: true, back: [],
    ground: [[".......:.......", "."]], put: [["banner", -3, 0, 1, 1, { flat: true }], ["banner", 3, 0, 1, 1, { flat: true }], ["knight", -6, 0, 2, 1], ["knight", 5, 0, 2, 1], ["banner", -8, 0, 1, 1, { flat: true }], ["banner", 8, 0, 1, 1, { flat: true }], ["knight", -11, 0, 2, 1], ["knight", 10, 0, 2, 1]] },
  spire: { look: "dawnspire", way: "spire", area: "dawnspire", inside: true, back: [],
    ground: [["o......o.....:.....o......o", "."], [".......:.......", "."]] },
  "temple-wardens": { look: "temple-wardens", way: "wardens", area: "dawnspire", inside: true, back: [], ground: [["o......o.....:.....o......o", "."], [".......:.......", "."]] },
  "temple-forest": { look: "temple-forest", way: "temple", area: "forest", inside: true, fires: [[-5, 0], [5, 0]], back: [], ground: [["o....,.oT....:....To.,....o", "."], [".......:.......", "."]] },
  "temple-desert": { look: "temple-desert", way: "temple", area: "desert", inside: true, fires: [[-5, 0], [5, 0]], back: [], ground: [["o....,.oT....:....To.,....o", "."], [".......:.......", "."]] },
  "temple-seaside": { look: "temple-seaside", way: "temple", area: "seaside", inside: true, fires: [[-5, 0], [5, 0]], back: [], ground: [["o....,.oT....:....To.,....o", "."], [".......:.......", "."]] },
  "temple-field": { look: "temple-field", way: "temple", area: "field", inside: true, fires: [[-5, 0], [5, 0]], back: [], ground: [["o....,.oT....:....To.,....o", "."], [".......:.......", "."]] },
};
let view = null;
export function plan(name, w, h, line, bare = false) {
  const S = STAGES[name], n = (Math.ceil(w / T) + 2) | 1, up = S.inside ? 0 : Math.ceil(line / T) + 1, down = Math.ceil((h - line) / T) + 2;
  const row = (r) => (typeof r === "string" ? r.repeat(n) : fit(r[0], n, r[1])), back = up ? S.back.slice(-up) : [], top = Array.from({ length: Math.max(0, up - back.length) }, () => "#");
  const map = [...top, ...back, ...Array.from({ length: down }, (_, i) => S.ground[Math.min(i, S.ground.length - 1)])].map(row).map((r) => (bare ? ".".repeat(n) : r));
  const it = floor({ map, name, put: (bare ? [] : S.put || []).filter(([, x, , wide = 1]) => (n >> 1) + x >= 0 && (n >> 1) + x + wide <= n).map(([name, x, y, wide = 1, tall = 1, more = {}]) => ({ name, x: (n >> 1) + x, y: up + y, w: wide, h: tall, ...more })) }, { look: S.look, area: S.area, way: S.way, hour: "day", id: `stage/${name}/${n}${S.seed || ""}${bare ? "/bare" : ""}`, exits: S.inside && !bare ? [{ type: "end" }] : [] });
  let r = it.next(); while (!r.done) r = it.next();
  const p = r.value; p.type = "side"; if (!S.inside) p.exits = []; p.marks = {}; p.gust = null;
  return { p, up, n };
}
// The wall goes on up past what the map needs: the same bricks again, going up into the dark.
const DARK = [10, 8, 26];
function higher(c, bare, w, line) {
  const top = line - 48, tall = 28, x = c.getContext("2d"), d = x.getImageData(0, 0, w, top), a = new Uint32Array(d.data.buffer), from = new Uint32Array(bare.getContext("2d").getImageData(0, 0, w, line).data.buffer);
  for (let y = 0; y < top; y += 1) for (let i = 0; i < w; i += 1) {
    const src = line - 42 + (((y - top) % tall) + tall) % tall, v = 1 - y / top, k = y * w + i;
    a[k] = from[src * w + i];
    const q = d.data, s4 = k * 4, b = (bayer(i, y) + 0.5) / 16, m = v * 1.25 > b ? (v * 1.25 - 0.55 > b ? 0.28 : 0.55) : 0.8;
    for (let z = 0; z < 3; z += 1) q[s4 + z] = Math.round(q[s4 + z] * m + DARK[z] * (1 - m));
  }
  x.putImageData(d, 0, 0);
}
// Painted once at this size, in daylight: the hour and the weather are laid over it by whoever asked.
function painted(name, w, h, line, bare) {
  const { p, up } = plan(name, w, h, line, bare), c = document.createElement("canvas");
  view = new MapView(c); view.size(w, h);
  view.draw({ place: p, hero: { x: -9, y: -9, fx: -9, fy: -9, go: 0, dir: "u", off: true }, run: { who: "her", wear: [] }, stop: { area: STAGES[name].area, way: STAGES[name].way }, room: { floors: { main: p }, at: "main" }, mode: "walk", tick: 0, fade: 0, slide: null, unseenBy: () => 0, sparks: [], drops: [], bits: [], cam: { x: (p.w * T - w) / 2, y: (2 + up) * T - line } });
  return c;
}
// By hand it takes half a second, which is a long time to stand and look at nothing. So they're painted beforehand, bigger
// than any screen wants (tools/dawnspire-play/stages.mjs), and a fight cuts its piece out of the middle.
export const BIG = { w: 640, h: 340, line: 190 };
export function paint(name, w = BIG.w, h = BIG.h, line = BIG.line) {
  const c = painted(name, w, h, line, false);
  if (STAGES[name].inside && line > 52) higher(c, painted(name, w, line + 2, line, true), w, line);
  return c;
}
const pics = new Map();
function want(name) {
  if (!STAGES[name]) return Promise.resolve();
  if (!pics.has(name)) { const im = new Image(), p = { im, ok: false }; im.src = new URL(`../../img/game/stage-${name}.png`, import.meta.url).href; p.come = im.decode().then(() => { p.ok = true; }, () => {}); pics.set(name, p); }
  return pics.get(name).come;
}
function stage(name, w, h, line) {
  const p = pics.get(name), c = document.createElement("canvas"); c.width = w; c.height = h;
  if (!p || !p.ok) return paint(name, w, h, line);
  const x = c.getContext("2d"), at = Math.round((w - BIG.w) / 2), top = line - BIG.line;
  if (at > 0) { x.save(); x.scale(-1, 1); x.drawImage(p.im, -at, top); x.drawImage(p.im, -at - BIG.w * 2, top); x.restore(); }
  x.drawImage(p.im, at, top); return c;
}

// Light through leaves: whole dots in the map's own checker, never a haze.
const mix = (c, to, k) => { let o = 0xff000000; for (const b of [0, 8, 16]) o |= Math.round(((c >> b) & 255) * (1 - k) + ((to >> b) & 255) * k) << b; return o >>> 0; };
const SUN = 0x9cf4ff, MOON = 0xf0c4a0, SHADE = 0x4a3214;
function leaflight(px, w, h, f, night) {
  const beams = [[0.1, 26, 0.62], [0.34, 13, 0.45], [0.62, 34, 0.7], [0.9, 16, 0.5]];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x, b = (bayer(x, y) + 0.5) / 16;
    const u = x - y * 0.62, down = Math.min(1, y / (f * 0.5)) * Math.min(1, (h * 0.98 - y) / (h * 0.36));
    let v = 0; for (const [at, wide, k] of beams) { const d = Math.abs(((u - at * w * 1.4 + w * 2.1) % (w * 1.4)) - w * 0.7); if (d < wide / 2) v = Math.max(v, k * Math.min(1, (wide / 2 - d) / 4)); }
    if (v * down > b) px[i] = mix(px[i], night ? MOON : SUN, night ? 0.2 : 0.26);
    // It closes in at the top and the bottom corners.
    const e = Math.max(0, 1 - y / (f * 0.42)) * 0.8 + Math.max(0, (y - f) / (h - f) - 0.55) * (Math.abs(x / w - 0.5) * 2) ** 2 * 1.3;
    if (e > b) px[i] = mix(px[i], SHADE, 0.42);
  }
}
// A hall has its windows down the sides: long pieces of sun, falling in from both.
function sidelight(px, w, h, f, night) {
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x, b = (bayer(x, y) + 0.5) / 16, m = Math.min(x, w - 1 - x) / (w / 2), u = Math.min(x, w - 1 - x) - (y - f * 0.55) * 1.15;
    const d = Math.abs((((u + 400) % 84) - 42)); const v = d < 17 && u < w * 0.2 && u > -150 ? Math.min(1, (17 - d) / 4) * (0.62 - m * 0.34) * Math.min(1, y / (f * 0.6)) : 0;
    if (v > b) px[i] = mix(px[i], night ? MOON : SUN, night ? 0.2 : 0.28);
    const e = Math.max(0, 0.34 - m) * 1.5 * (1 - v * 2) + Math.max(0, 1 - y / (f * 0.5)) * 0.4; if (e > b) px[i] = mix(px[i], SHADE, 0.34);
  }
}
// A temple has its fires: warm close to them, dark in the corners.
const EMBER = 0x4c9cff, FLARE = 0x9ce4ff;
const firelight = (at, cold) => (px, w, h, f) => {
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x, b = (bayer(x, y) + 0.5) / 16; let v = 0;
    for (const [dx, dy] of at) v = Math.max(v, 1 - Math.hypot(x - w / 2 - dx * T, (y - f - dy * T) * 1.25) / 74);
    if (v * 0.9 > b) px[i] = mix(px[i], v > 0.62 ? FLARE : EMBER, 0.24);
    const e = Math.max(0, Math.abs(x / w - 0.5) * 2 - 0.5) * 0.9 + Math.max(0, (y - f) / (h - f) - 0.5) * 0.7 - v; if (e > b) px[i] = mix(px[i], cold, 0.4);
  }
};
const LIGHT = { forest: leaflight, halls: sidelight };
const lightOf = (S) => LIGHT[S.look] || (S.inside || S.still ? firelight(S.fires || [], 0x40201a) : () => {});
// By the look of the room first, then the kind of place, then the part of the country.
const HOME = { forest: "arches", seaside: "shore", wreck: "shore", desert: "dunes", field: "barley", halls: "great", cellars: "vault", spire: "spire", dawnspire: "spire", cave: "blue", ruins: "wall", wick: "hedges" };
const LOOKS = { halls: "great", dawnspire: "spire", spire: "spire", cave: "blue", ruins: "wall", cellars: "vault" };
STAGE.of = (area, sky) => {
  const S = sky || {};
  if (STAGES[S.look] || LOOKS[S.look]) return STAGES[S.look] ? S.look : LOOKS[S.look];
  return STAGES[S.way] && STAGES[S.way].area === area ? S.way : HOME[area] || null;
};
STAGE.want = (area, sky) => want(STAGE.of(area, sky));
STAGE.info = (name) => STAGES[name];
STAGE.paint = (s, name, f, now) => {
  const c = stage(name, s.w, s.h, f);
  s.px.set(new Uint32Array(c.getContext("2d").getImageData(0, 0, s.w, s.h).data.buffer));
  const S = STAGES[name], shut = S.inside || S.still;
  s.after = shut || !now || (!now.weather && !now.under) ? () => lightOf(S)(s.px, s.w, s.h, f, !shut && !!now && ["night", "gloom"].includes(now.hour)) : null;
};
