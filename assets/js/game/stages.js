/*
  The Long Road to Dawnspire: where a fight happens, in the map's own hand.
  Each place is a piece of map, seen from the same side as always: the
  thick of it along the back, something standing in front of that, and
  clear ground to fight on. The map's own painter draws it, so a fight
  looks like the spot you were walking through.
*/

import { MapView, PAD } from "./mapview.js?v=k3";
import { floor } from "./road.js?v=k3";

const T = 16;
// A row out of a pattern, however wide it has to be: the middle bit stays in the middle.
const fit = (s, n, fill) => { const cut = Math.max(0, s.length - n) >> 1; s = s.slice(cut, cut + n); const l = (n - s.length) >> 1; return fill.repeat(l) + s + fill.repeat(Math.max(0, n - s.length - l)); };
/*
  back: rows from the horizon up, nearest last. ground: rows from there
  down. Each is [pattern, what carries it on to the sides].
*/
export const STAGES = {
  arches: { look: "forest", way: "arches", area: "forest",
    back: ["#", "#", "#", ["##o#####..#####o##", "#"], ["#..............o.#", "#"], ["o.KKKK.b..KKKKK.oo", "."], [".KKK..:::...KK.b..", "."]],
    ground: [["..,...::::....b...", "."], ["......:::.........", "."], [".......::.........", "."], ["..................", "."], ["..................", "."], ["..................", "."], ["..................", "."], ["..................", "."]] },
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
