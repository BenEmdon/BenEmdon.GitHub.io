/*
  The Long Road to Dawnspire: who's drawn how, in a fight.

  Everybody has one name on Art's list (look.js). Until a drawing lands,
  the old monsters stand in for the new ones, at the new sizes, so
  nothing here changes when it does.
*/

import { BIG, bigOne } from "./bigones.js?v=k3";
import { Surface, paint, tables, IDX, bayer } from "./pixels.js?v=k3";
import { draw, drawPal, PALS } from "./beasts.js?v=k3";
import { drawSmall, setHero } from "./people.js?v=k3";
import { dense, sheetOf } from "./dense.js?v=k3";
import { litSheet, nearAll } from "./light.js?v=k3";
import { litFrame } from "./lamps.js?v=k3";
import { dotted } from "./dots.js?v=k3";

let Look = null;
let FINE = { wee: 2 };
// One dot of a fight is a whole number of the screen's own, and about two go into a unit. n: how many of the screen's to a unit.
export const fineAt = (n) => { const px = Math.max(1, Math.ceil(n / 2)); return { px, D: n / px }; };
export const setFine = (D) => { FINE.wee = D; };
export const finer = () => FINE.wee;
let backdrop = null; // the old painted places, until the new ones land
let looking = null;
export const loadLook = () => (looking ||= getLook()); // asked twice, everybody waits for the same one
async function getLook() {
  if (Look !== null) return;
  try { ({ backdrop } = await import("./scenes.js?v=k3")); } catch { backdrop = null; }
  try { const m = await import("./look.js?v=k3"); Look = m.Look || m; if (m.FINE) ({ FINE } = m); if (Look.all) await Look.all(); else if (Look.load) await Look.load(); await import("./stages.js?v=k3"); if (Look.want) await Look.want(["wee/cat"]); } catch { Look = false; }
}
const has = (name) => !!Look && (Look.has ? Look.has(name) : true);

PALS.flame ||= PALS.imp; // until it's drawn
// Our id, Art's name, and [the stand-in, its scale].
const FIG = {
  vulture: ["vulture", "vulture", 0.86], ogre: ["dune-ogre", "mudlump", 1], crab: ["teapot-crab", "crab", 0.86], sandgolem: ["sand-golem", "bucketed", 0.95], jelly: ["jelly", "jelly", 0.92],
  cavewolf: ["cave-wolf", "hound", 0.95], deadwood: ["deadwood", "branch", 0.9], toadstool: ["toadstool", "toadstool", 0.86], woodwolf: ["wood-wolf", "hound", 1.05], halberdier: ["halberdier", "pike", 0.82],
  skeleton: ["skeleton", "pike", 0.7], crow: ["storm-crow", "gull", 0.95], torchbearer: ["torchbearer", "torchy", 0.8], paperwork: ["paperwork", "papers", 0.86], snuffer: ["snuffer", "snuffer", 0.86], boiler: ["boiler-golem", "bellows", 1], echo: ["echo", "echo", 0.86],
  longshadow: ["long-shadow", "leaning", 0.86], nightwatch: ["night-watch", "watch", 0.86], lampmoths: ["lamp-moths", "lampmoths", 0.86],
  landlord: ["landlord", "landlord", 0.96], tangle: ["tangle", "tangle", 0.96], captain: ["captain", "captain", 0.92], undertow: ["undertow", "undertow", 0.9], umber: ["umber", "umber", 0.9], pondman: ["pond-man", null, 1], shade: ["leftover", "looseend", 0.6],
};
// Not drawn yet, so somebody else stands there for testing. A drawing called wee/<our id> takes over by itself.
const LIKE = {
  hermit: "crab", sailor: "ogre", eel: "vulture", beetle: "crab", ball: "jelly", stag: "woodwolf", acorns: "toadstool", hayboar: "cavewolf", hive: "deadwood", bee: "crow", armour: "halberdier", mirror: "echo", barrel: "boiler", ratking: "ogre",
  scree: "sandgolem", mossback: "toadstool", idol: "deadwood", menhir: "sandgolem", lamplighter: "boiler", bellringer: "nightwatch", sweeper: "longshadow", doorkeeper: "boiler",
  asker: "landlord", twokings: "captain", twoking: "captain", strawking: "tangle", mill: "tangle", bookwyrm: "undertow", cellarmother: "tangle", egg: "jelly", hatchling: "snuffer", firstwarden: "captain", gloam: "umber", becalyn: "umber",
};
const fig = (id) => FIG[id] || FIG[LIKE[id]] || FIG.shade;
// All to one scale, like the map: a cat's a cat and an ogre's an ogre. Grandfather Moss is drawn three times, young to old.
export const artName = (id) => (FIG[id] || !LIKE[id] || (Look && Look.has && Look.has(`wee/${id}`)) ? `wee/${FIG[id] ? FIG[id][0] : id}` : `wee/${fig(id)[0]}`);
const nameOf = (kind, id, who, more = 0) => (kind === "hero" ? `wee/hero-${who}` : id === "bear" && more < 3 ? "wee/bear-1" : id === "bear" && more >= 6 ? "wee/bear-3" : artName(id));
export const TALL = (id) => ({ landlord: 128, tangle: 140, captain: 140, undertow: 140, umber: 156, pondman: 150, shade: 56, crab: 74, jelly: 78, toadstool: 84, firstwarden: 200, becalyn: 200, mill: 170, asker: 150, bookwyrm: 150, cellarmother: 150, twokings: 120, twoking: 110, strawking: 130, gloam: 100, egg: 30, hatchling: 40, bee: 26, ball: 60, acorns: 48, scree: 50 }[id] || 100);

/* ---------- a drawing turned into something a canvas can stamp ---------- */

const [, , LIT] = tables({ look: "field", cloak: "cobalt" });
for (let i = 0; i < LIT.length; i += 1) { const v = LIT[i]; if (v >>> 24) { const [r, g, b] = nearAll([v & 255, (v >> 8) & 255, (v >> 16) & 255]); LIT[i] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; } } // spells and sparks out of the same palette as everything else
const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
export function stamp(s, tint = null) {
  const c = make(s.w, s.h);
  if (!tint) { paint(c, s, LIT); return c; }
  const one = new Uint32Array(LIT.length).fill(LIT[IDX[tint]]);
  paint(c, s, one);
  return c;
}
const shelf = new Map();
function kept(key, fn) {
  let v = shelf.get(key);
  if (v) { shelf.delete(key); shelf.set(key, v); return v; }
  v = fn();
  shelf.set(key, v);
  if (shelf.size > 900) shelf.delete(shelf.keys().next().value);
  return v;
}
const q = (v, n = 5) => Math.round((v || 0) * n) / n;
const ease = (t) => t * t * (3 - 2 * t);
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// Fight drawings are big, so they load when somebody's about to need one.
// Never keeps anybody waiting: after two seconds the stand-ins go on.
export async function want(who, foes = [], area = "") {
  await loadLook();
  if (!Look || !Look.want) return;
  const names = [`wee/hero-${who || "her"}`, `wee-gear/${who || "her"}-torch`, ...foes.map(artName), ...foes.flatMap((id) => BIG[id] || []).map((n) => `big/${n}`)];
  const ready = Promise.all([Look.want(names).then(() => Promise.all(names.filter(has).map((n) => Look.size(n).d).filter(Boolean).map((d) => came(d.s).come))), area && Look.wantBack ? Look.wantBack(area) : 0]);
  try { await Promise.race([ready, new Promise((r) => { setTimeout(r, 2000); })]); } catch { /* the stand-ins will do */ }
  if (Look.flashes) Look.flashes(names.slice(2).filter((n) => n[0] === "w"));
}

// What a fight with these ones will want, to be fetched while you're still on your way there.
export const drawingsOf = (foes) => [...foes.map(artName), ...foes.flatMap((id) => BIG[id] || []).map((n) => `big/${n}`)].filter(has);

// How long each act runs, in ms, and what the old drawings make of it.
const LONG = { idle: 1600, wind: 260, attack: 420, swing: 480, cast: 460, guard: 400, hurt: 380, trick: 560, fall: 700, ult: 1700, win: 1600, low: 1600 };
export const long = (id, act) => (has(artName(id)) && Look.long ? Look.long(artName(id), act) || LONG[act] : LONG[act] || 500);
function pose(act, t, more) {
  const u = t / (LONG[act] || 500);
  const p = { t: 0, w: 0, s: 0, h: 0, c: 0, g: more.charging ? 1 : 0, u: 0, mad: more.mad ? 1 : 0, blink: more.blink ? 1 : 0, type: more.type || "plain" };
  if (act === "idle" || act === "low" || act === "win" || act === "up" || act === "open") p.t = Math.floor((t % 1600) / 100) / 16;
  if (act === "wind") p.w = ease(Math.min(1, u));
  if (act === "attack" || act === "swing") p.s = 1 - ease(seg(u, 0.45, 1));
  if (act === "cast" || act === "guard") p.w = Math.sin(Math.min(1, u) * Math.PI);
  if (act === "hurt") p.h = 1 - ease(seg(u, 0.25, 1));
  if (act === "trick") p.c = Math.sin(Math.min(1, u) * Math.PI);
  if (act === "fall") p.h = 1;
  if (act === "sleep") { p.blink = 1; p.t = Math.floor((t % 3200) / 200) / 16; }
  if (act === "ult") { p.g = 1 - seg(u, 0.1, 0.2); p.u = u < 0.14 ? 0 : 1 - ease(seg(u, 0.8, 1)); }
  return p;
}

// A hill with legs. Only until he's drawn.
function hill(p) {
  const s = new Surface(170, 150);
  const b = Math.round(Math.sin(p.t * 6.28) * 2);
  for (const x of [48, 106]) { s.oval(x, 134, 15, 12, "bark1"); s.oval(x - 2, 131, 13, 9, "bark2"); }
  for (let x = 6; x < 164; x += 1) { const u = (x - 85) / 79; const top = Math.round(58 + 62 * u * u * (0.7 + 0.3 * u * u)) - b; for (let y = top; y < 130; y += 1) { const d = y - top; s.set(x, y, d < 3 ? "leaf4" : d < 8 ? "leaf3" : bayer(x, y) < 9 - d / 9 ? "moss3" : x > 110 ? "moss1" : "moss2"); } }
  s.line(92, 58 - b, 98, 30 - b, "bark1", 5); s.line(98, 32 - b, 88, 16 - b, "bark1", 3); s.line(98, 34 - b, 112, 20 - b, "bark1", 3);
  for (const [x, y, r] of [[86, 14, 10], [100, 10, 12], [114, 17, 9]]) { s.oval(x, y - b, r, r * 0.8, "leaf2"); s.oval(x - 2, y - 2 - b, r * 0.7, r * 0.5, "leaf3"); }
  const e = p.blink ? 0 : 1; for (const x of [42, 60]) s.rect(x, 86 - b, 4, 1 + e * 3, "ink");
  s.rect(47, 98 - b + (p.h ? 2 : 0), 11, 2, "moss0");
  return Object.assign(s, { ox: 85, oy: 142 });
}

// The person, facing right.
function person(p, who, gear, scale) {
  setHero(who);
  return drawSmall("hero", "l", { t: p.t, w: p.w, s: p.s, h: p.h, blink: p.blink, empty: true }, scale);
}

// Whether they're one of the new drawings, which have no shadow of their own.
export const fresh = (kind, id, who, more) => { const n = nameOf(kind, id, who, more); return has(n) && !!Look.size(n).d; };

// Whether somebody's drawn doing this.
export const does = (id, act) => { const n = artName(id), a = has(n) && Look.size(n).d; return !!(a && a.acts && a.acts[act]); };

// How far a drawing goes to each side of their feet, in dots, whatever they do.
export function reach(o) { const name = nameOf(o.kind, o.id, o.who, o.more), a = has(name) && Look.size(name).d; return a && !(o.gear || []).length ? [Math.max(a.ax, a.w - a.ax), Math.max(a.ax, a.w - a.ax)] : null; }

// How much room somebody takes up, standing still: left and right of their
// feet, and how tall. Measured from the drawing itself, once.
const sizes = new Map();
export function body(kind, id, who, more = 0) {
  const name = nameOf(kind, id, who, more);
  const drawn = has(name);
  const own = drawn && Look.size(name).d; // one of the new drawings: it says how big it is in dots
  if (own) {
    const [first] = own.acts.idle || own.acts.stand || [0]; const [, , w, h, ox, oy] = own.q[first]; const D = FINE.wee; void h;
    const b = own.b || [own.ax - ox, ox + w - own.ax, own.ay - oy]; // b: somebody with a tail or a spear says how much of it counts
    return { l: Math.round(b[0] / D), r: Math.round(b[1] / D), tall: Math.round(b[2] / D) };
  }
  const key = `${name}${drawn}`;
  if (sizes.has(key)) return sizes.get(key);
  let b = { l: 50, r: 50, tall: TALL(id) };
  if (id === "landlord" || id === "tangle" || id === "undertow") b = { l: 80, r: 80, tall: TALL(id) };
  if (id === "pondman") b = { l: 85, r: 85, tall: 150 };
  if (id === "shade") b = { l: 26, r: 26, tall: 56 };
  if (drawn) {
    const c = make(420, 320);
    const x = c.getContext("2d", { willReadFrequently: true });
    Look.draw(x, name, 210, 300, { act: "idle", t: 0 });
    const d = x.getImageData(0, 0, 420, 320).data;
    let [l, r, top] = [420, 0, 320];
    for (let j = 0; j < 320; j += 1) for (let i = 0; i < 420; i += 1) if (d[(j * 420 + i) * 4 + 3] > 200) { if (i < l) l = i; if (i > r) r = i; if (j < top) top = j; }
    if (r < l) return b; // still on its way
    b = { l: 210 - l, r: r - 210 + 1, tall: 300 - top };
    if (id === "pondman") b = { ...b, l: Math.min(b.l, 124), r: Math.min(b.r, 104) }; // the others stand in front of him
  }
  sizes.set(key, b);
  return b;
}

// The light they're standing in (light.js), while a fight's being drawn. Nobody else is lit.
let LIGHT = null, SIDE = 1;
export const standIn = (L, side = 1) => { LIGHT = L; SIDE = side; };
const raw = new Map(); // the drawings as they came, to be put through the light
function came(s) {
  if (!raw.has(s)) { const im = new Image(), p = { im, ok: false, come: null }; im.src = new URL(`../../img/game/${s}.png?v=k3`, import.meta.url).href; p.come = im.decode().then(() => { p.ok = true; }, () => { raw.delete(s); }); raw.set(s, p); if (raw.size > 40) raw.delete(raw.keys().next().value); }
  return raw.get(s);
}
const ONCE = { rise: 1, wind: 1, attack: 1, cast: 1, swing: 1, hurt: 1, fall: 1, trick: 1, ult: 1, split: 1, spot: 1 }, FPS = { idle: 5, stand: 2, walk: 8, wind: 7, attack: 12, swing: 12, cast: 10, hurt: 10, fall: 8, trick: 8, ult: 9, sleep: 2, up: 6, split: 9 };
const over = (g) => (g === "slippers" ? 0 : /cloak|cape/.test(g) ? 1 : /gloves/.test(g) ? 2 : g === "torch" ? 3 : 4); // what goes on over what
// The same frame look.js would pick, and everything they have on, back to front. No if something isn't here yet.
function layers(name, a, act, t, gear) {
  const own = a.acts.cast && a.acts.wind && !a.acts[act] && (act === "swing" ? [a.acts.wind[0], a.acts.wind[1] + a.acts.cast[1]] : act === "guard" ? a.acts.wind : null);
  const r = own || a.acts[act] || a.acts[act === "stand" ? "idle" : act === "idle" ? "stand" : act === "swing" || act === "cast" ? "attack" : act === "walk" ? "stand" : "idle"] || [0, a.f];
  const n = Math.floor((t / 1000) * (r[2] || FPS[act] || 6)), fr = r[0] + (ONCE[act] ? Math.min(r[1] - 1, n) : n % r[1]), pre = name.startsWith("wee/hero-") ? `wee-gear/${name.slice(9)}-` : "gear/";
  const list = [...(gear || [])].sort((g, h) => over(g) - over(h)), put = [...list.map((g) => `${pre}${g}-back`), name, ...list.map((g) => pre + g)].filter(has).map((q) => Look.size(q).d);
  return put.some((b) => !b || !came(b.s).ok) ? null : [fr, put];
}
// The neckerchief they chose, on the two reds it's drawn in.
const scarves = new Map(), scarf = (h) => { if (!scarves.has(h)) { const n = parseInt(h.replace("#", ""), 16), c = [n >> 16, (n >> 8) & 255, n & 255], p = ([r, g, b]) => ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; scarves.set(h, { key: h, to: new Map([[p([217, 89, 76]), p(c)], [p([168, 58, 66]), p([c[0] * 0.74, c[1] * 0.68, c[2] * 0.78])]]) }); } return scarves.get(h); };
// That frame out of the sheet as it looks in this light.
function lit(ctx, name, a, x, y, act, t, gear, neck) {
  const all = layers(name, a, act, t, gear); if (!all) return false; const [fr, put] = all;
  if (LIGHT.fig) { // a place with its own lamps
    const main = { s: a.s, key: name, im: came(a.s).im, q: a.q[(a.acts.idle || a.acts.stand || [0])[0]] };
    for (const b of put) { const f = Math.min(fr, b.q.length - 1), [, , qw, qh, ox, oy] = b.q[f]; if (qw && qh) ctx.stamp(litFrame(b, came(b.s).im, f, LIGHT, main, neck && (b === a || /-cloak$/.test(b.s)) ? scarf(neck) : null), 0, 0, qw, qh, x, y, ox - b.ax, oy - b.ay); }
    return true;
  }
  for (const b of put) { const f = Math.min(fr, b.q.length - 1), [qx, qy, qw, qh, ox, oy] = b.q[f]; if (qw && qh) ctx.stamp(litSheet(b, came(b.s).im, LIGHT, neck && (b === a || /-cloak$/.test(b.s)) ? neck : null, SIDE, f), qx, qy, qw, qh, x, y, ox - b.ax, oy - b.ay); }
  return true;
}
// Their shadow on the ground: the same frame laid down flat, leaning away from the light, and thinner the further it gets from their feet.
const cast$ = new Map();
let page$ = null;
export function castBy(o, way, dark, whole = false) {
  const name = nameOf(o.kind, o.id, o.who, o.more), a = has(name) && Look.size(name).d; if (!a || !a.acts) return null;
  const all = layers(name, a, o.act || "idle", o.t || 0, o.gear); if (!all) return null; const [fr, put] = all, key = `${name}|${fr}|${put.length}${(o.gear || []).join()}|${way.skew.toFixed(2)}|${way.near.toFixed(2)}|${dark}|${whole}`;
  let c = cast$.get(key); if (c) return c;
  if (cast$.size > 260) cast$.clear();
  const W = a.w, H = a.ay + 1; if (!page$ || page$.width < W || page$.height < H) page$ = make(Math.max(W, page$ ? page$.width : 0), Math.max(H, page$ ? page$.height : 0));
  const x = page$.getContext("2d", { willReadFrequently: true }); x.clearRect(0, 0, page$.width, page$.height);
  for (const b of put) { const [qx, qy, qw, qh, ox, oy] = b.q[Math.min(fr, b.q.length - 1)]; if (qw && qh) x.drawImage(came(b.s).im, qx, qy, qw, qh, ox - b.ax + a.ax, oy - b.ay + a.ay, qw, qh); }
  const d = x.getImageData(0, 0, W, H).data, S = Math.ceil(H * Math.abs(way.skew)) + 1, N = Math.ceil(H * Math.abs(way.near)) + 2; let top = 0; find: for (; top < H; top += 1) for (let i = 0; i < W; i += 1) if (d[(top * W + i) * 4 + 3] > 200) break find;
  const tall = Math.max(1, H - top), cw = W + S * 2, ch = N * 2 + 2, on = new Uint8Array(cw * ch);
  for (let j = H - 1; j >= top; j -= 1) { const up = H - 1 - j, dx = S + Math.round(up * way.skew), dy = N + Math.round(up * way.near), thin = whole ? 99 : 13.5 - (up / tall) * 9; for (let i = 0; i < W; i += 1) if (d[(j * W + i) * 4 + 3] > 200 && bayer(i + dx, dy) + 0.5 < thin && dy >= 0 && dy < ch && i + dx >= 0 && i + dx < cw) on[dy * cw + i + dx] = 1; }
  c = dotted(cw, ch, dark, (i, j) => on[j * cw + i]); c.ox = a.ax + S; c.oy = N;
  cast$.set(key, c); return c;
}
// Where the feet are: how far to the left and right of the middle the lowest part of somebody goes, in units.
const soles = new Map();
export function feet(kind, id, who, more = 0) {
  const name = nameOf(kind, id, who, more), a = has(name) && Look.size(name).d; if (!a || !a.acts) return null;
  const p = came(a.s); if (!p.ok) return null;
  if (!soles.has(name)) {
    const [first] = a.acts.idle || a.acts.stand || [0], [qx, qy, qw, qh, ox, oy] = a.q[first], c = make(qw, qh), x = c.getContext("2d", { willReadFrequently: true }), n = Math.min(qh, Math.max(5, Math.round(qh * 0.07))); x.drawImage(p.im, qx, qy, qw, qh, 0, 0, qw, qh);
    const d = x.getImageData(0, qh - n, qw, n).data; let l = qw, r = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const X = (i / 4) % qw; if (X < l) l = X; if (X > r) r = X; }
    soles.set(name, [a.ax - ox - l, r + 1 + ox - a.ax, a.ay - oy - qh]);
  }
  const [l, r, up] = soles.get(name), D = FINE.wee; return [l / D, r / D, up / D];
}

// Where each foot is, for somebody with a wide stance: [dots from the middle, dots over the line, half its width].
const toes = new Map();
export function spotsOf(kind, id, who, more = 0) {
  const name = nameOf(kind, id, who, more), a = has(name) && Look.size(name).d; if (!a || !a.acts || !came(a.s).ok) return null;
  if (!toes.has(name)) {
    const [first] = a.acts.idle || a.acts.stand || [0], [qx, qy, qw, qh, ox, oy] = a.q[first], n = Math.min(qh, Math.round(qh * 0.3)), c = make(qw, n), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(came(a.s).im, qx, qy + qh - n, qw, n, 0, 0, qw, n);
    const d = x.getImageData(0, 0, qw, n).data, low = Array.from({ length: qw }, (_, i) => { for (let j = n - 1; j >= 0; j -= 1) if (d[(j * qw + i) * 4 + 3] > 200) return j; return -1; }), out = [];
    for (let i = 0; i < qw; i += 1) { if (low[i] < 0) continue; let l = i, r = i; while (l > 0 && low[l - 1] >= low[i] - 2 && low[l - 1] <= low[i]) l -= 1; while (r < qw - 1 && low[r + 1] >= low[i] - 2 && low[r + 1] <= low[i]) r += 1; if ((l > 0 && low[l - 1] > low[i]) || (r < qw - 1 && low[r + 1] > low[i])) continue; out.push([Math.round((l + r) / 2) + ox - a.ax, oy + qh - n + low[i] - a.ay + 1, Math.round((r - l) / 2) + 3]); i = r; }
    toes.set(name, out.length < 12 ? out : out.sort((p, q) => q[1] - p[1]).slice(0, 12));
  }
  return toes.get(name);
}

/*
  one({ kind: "foe" | "pal" | "hero", id, act, t, ... }) draws somebody
  standing with their feet at x, y. Returns how tall they came out.
*/
export function one(ctx, o, x, y) {
  const { kind, id, act = "idle", t = 0, tint = null, gone = 0, alpha = 1, k = 1 } = o;
  const name = nameOf(kind, id, o.who, o.more);
  if (has(name)) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - gone);
    if (ctx.D) ctx.translate(x - Math.round(x), y - Math.round(y)); // he moves a dot at a time, not a unit
    const z = LIGHT && !tint && ctx.stamp && Look.size(name).d;
    if (!(z && z.acts && lit(ctx, name, z, Math.round(x), Math.round(y), act, t, o.gear, o.neck))) Look.draw(ctx, name, Math.round(x), Math.round(y), { act, t, flash: tint ? (tint === "ink" ? "dark" : tint === "glass" ? "glass" : kind === "foe" ? "white" : "hit") : null, gear: o.gear, neck: o.neck, charging: o.charging, mad: o.mad, state: o.state });
    ctx.restore();
    return Look.size ? Look.size(name).h : 110;
  }
  const p = pose(act, t, o);
  for (const f of ["w", "s", "h", "c", "g", "u"]) p[f] = q(p[f]);
  const flip = kind === "hero";
  const s = kept(`${kind}${id}${o.who || ""}${k}${tint || ""}${Object.values(p).join()}`, () => {
    let d;
    if (kind === "hero") d = person(p, o.who, o.gear, 1.12 * k);
    else if (kind === "pal") d = drawPal(PALS[id] ? id : "cat", p, 0.86 * k * 0.5);
    else if (id === "pondman") d = hill(p);
    else d = draw(fig(id)[1], p, fig(id)[2] * k * 0.5);
    let top = d.h;
    for (let i = 0; i < d.px.length; i += 1) if (d.px[i]) { top = Math.floor(i / d.w); break; }
    return { img: stamp(d, tint), ox: d.ox, oy: d.oy, tall: d.oy - top };
  });
  ctx.save();
  ctx.globalAlpha = alpha * Math.max(0, 1 - gone);
  if (flip) { ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(s.img, -s.ox, Math.round(y) - s.oy); } else ctx.drawImage(s.img, Math.round(x) - s.ox, Math.round(y) - s.oy);
  ctx.restore();
  return s.tall;
}

/* ---------- where it's happening ---------- */

const PLACE = { wick: "kingdom", desert: "desert", seaside: "seaside", cave: "cellars", forest: "forest", field: "field", halls: "halls", cellars: "cellars", dawnspire: "tower", spire: "tower", roof: "tower" };
// Art's places move, so they're drawn fresh every frame.
// sky: { weather, hour, under }, what it was like in the room you came from.
export function place(ctx, area, w, h, floor, t, sky = null) {
  if (Look && Look.backs && Look.backs[area]) { Look.back(ctx, area, t, { w, h, floor, sky }); return; }
  ctx.drawImage(ground(area, w, h, floor), 0, 0);
}
export function ground(area, w, h, floor) {
  if (Look && Look.backs && Look.backs[area]) return kept(`look${area}${w}x${h}${floor}`, () => { const c = make(w, h); Look.back(c.getContext("2d"), area, 0, { w, h, floor }); return c; });
  return kept(`back${area}${w}x${h}${floor}`, () => { if (backdrop) return stamp(backdrop(PLACE[area] || "field", w, h, floor)); const c = make(w, h); const x = c.getContext("2d"); x.fillStyle = "#9fd0e8"; x.fillRect(0, 0, w, floor); x.fillStyle = "#8fc27a"; x.fillRect(0, floor, w, h - floor); return c; });
}

/* ---------- pictures for cards and small marks ---------- */

export function picture(id) { // "card:match", "keep:mug", "work:brazier", "small:fire", "kit:heart": every one is in the atlas
  return kept(`pic${id}`, () => {
    const name = `pic/${id.replace(/:/g, "-")}`;
    if (!has(name) || !Look.size) return make(9, 9);
    const z = Look.size(name), c = make((z.d || z).w, (z.d || z).h);
    Look.pic(c.getContext("2d"), name, 0, 0);
    return c;
  });
}
// Somebody's portrait for a sheet, standing still.
export function portrait(o, w, h) { const [c, x] = sheetOf(w, h, FINE.wee); one(x, { act: "idle", t: 0, ...o }, w / 2, h - 4); return c; }
export const bigUlt = (ctx, id, o) => bigOne(ctx, id, Look, o);
export async function load(names) { try { if (Look && Look.want) await Look.want(names); } catch { /* a stand-in will do */ } }
// Somebody from the map, or from the talking scenes, by their name in the atlas.
export function somebody(name) {
  const z = has(name) && Look.size ? Look.size(name) : { w: 20, h: 26 };
  if (z.d) { // dot for dot, a dot of the canvas to a dot of the drawing
    const D = z.d.w / z.w; const c = make(z.d.w + 4, z.d.h + 4); const x = dense(c.getContext("2d"), 1);
    c.dots = true; c.fine = Math.max(1, D); x.translate(z.d.ax + 2, z.d.ay + 2); Look.draw(x, name, 0, 0, { act: "idle", dir: "d", t: 0 });
    return c;
  }
  const c = make(z.w + 4, z.h + 4);
  if (has(name)) Look.draw(c.getContext("2d"), name, c.width / 2, c.height - 2, { act: "idle", dir: "d", t: 0 });
  return c;
}
export { stamp as surface, make, LIT };
