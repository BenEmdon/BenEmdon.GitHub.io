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
};
const kept = new Map();
let view = null;
export function plan(name, w, h, line) {
  const S = STAGES[name], n = Math.ceil(w / T) + 2, up = Math.ceil(line / T) + 1, down = Math.ceil((h - line) / T) + 2;
  const row = (r) => (typeof r === "string" ? r.repeat(n) : fit(r[0], n, r[1])), back = S.back.slice(-up), top = Array.from({ length: Math.max(0, up - back.length) }, () => "#");
  const map = [...top, ...back, ...Array.from({ length: down }, (_, i) => S.ground[Math.min(i, S.ground.length - 1)])].map(row);
  const it = floor({ map, name, put: (S.put || []).map((o) => ({ ...o })) }, { look: S.look, area: S.area, way: S.way, hour: "day", id: `stage/${name}/${n}` });
  let r = it.next(); while (!r.done) r = it.next();
  const p = r.value; p.type = "side"; p.exits = []; p.marks = {}; p.gust = null;
  return { p, up, n };
}
// Painted once at this size, in daylight: the hour and the weather are laid over it by whoever asked.
export function stage(name, w, h, line) {
  const key = `${name}${w}x${h}x${line}`; if (kept.has(key)) return kept.get(key);
  const { p, up } = plan(name, w, h, line), c = document.createElement("canvas");
  view = new MapView(c); view.size(w, h);
  const g = { place: p, hero: { x: -9, y: -9, fx: -9, fy: -9, go: 0, dir: "u", off: true }, run: { who: "her", wear: [] }, stop: { area: STAGES[name].area, way: STAGES[name].way }, room: { floors: { main: p }, at: "main" }, mode: "walk", tick: 0, fade: 0, slide: null, unseenBy: () => 0, sparks: [], drops: [], bits: [], cam: { x: PAD.x * 0 + (p.w * T - w) / 2, y: (2 + up) * T - line } };
  view.draw(g);
  if (kept.size > 3) kept.delete(kept.keys().next().value);
  kept.set(key, c); return c;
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
const LIGHT = { forest: leaflight };
STAGE.of = (area, sky) => (sky && sky.way && STAGES[sky.way] ? sky.way : { forest: "arches" }[area] || null);
STAGE.paint = (s, name, f, now) => {
  const c = stage(name, s.w, s.h, f);
  s.px.set(new Uint32Array(c.getContext("2d").getImageData(0, 0, s.w, s.h).data.buffer));
  s.after = !now || (!now.weather && !now.under) ? () => (LIGHT[STAGES[name].look] || (() => {}))(s.px, s.w, s.h, f, !!now && ["night", "gloom"].includes(now.hour)) : null;
};
