/*
  The Long Road to Dawnspire: who's drawn how, in a fight.

  Everybody has one name on Art's list (look.js). Until a drawing lands,
  the old monsters stand in for the new ones, at the new sizes, so
  nothing here changes when it does.
*/

import { Surface, paint, tables, IDX, bayer } from "./pixels.js?v=k3";
import { draw, drawPal, PALS } from "./beasts.js?v=k3";
import { drawSmall, setHero } from "./people.js?v=k3";
import { thing, panel } from "./pictures.js?v=k3";
import { small, WORK } from "./icons.js?v=k3";

let Look = null;
let backdrop = null; // the old painted places, until the new ones land
export async function loadLook() {
  if (Look !== null) return;
  try { ({ backdrop } = await import("./scenes.js?v=k3")); } catch { backdrop = null; }
  try { const m = await import("./look.js?v=k3"); Look = m.Look || m; if (Look.load) await Look.load(); } catch { Look = false; }
}
const has = (name) => !!Look && (Look.has ? Look.has(name) : true);

PALS.flame ||= PALS.imp; // until it's drawn
// Our id, Art's name, and [the stand-in, its scale].
const FIG = {
  vulture: ["vulture", "vulture", 0.86], ogre: ["dune-ogre", "mudlump", 1], crab: ["teapot-crab", "crab", 0.86], sandgolem: ["sand-golem", "bucketed", 0.95], jelly: ["jelly", "jelly", 0.92],
  cavewolf: ["cave-wolf", "hound", 0.95], deadwood: ["deadwood", "branch", 0.9], toadstool: ["toadstool", "toadstool", 0.86], woodwolf: ["wood-wolf", "hound", 1.05], halberdier: ["halberdier", "pike", 0.82],
  skeleton: ["rattlebones", "pike", 0.7], crow: ["storm-crow", "gull", 0.95], torchbearer: ["torchbearer", "torchy", 0.8], paperwork: ["paperwork", "papers", 0.86], snuffer: ["snuffer", "snuffer", 0.86], boiler: ["boiler-golem", "bellows", 1], echo: ["echo", "echo", 0.86],
  longshadow: ["long-shadow", "leaning", 0.86], nightwatch: ["night-watch", "watch", 0.86], lampmoths: ["lamp-moths", "lampmoths", 0.86],
  landlord: ["landlord", "landlord", 0.96], tangle: ["tangle", "tangle", 0.96], captain: ["captain", "captain", 0.92], undertow: ["undertow", "undertow", 0.9], umber: ["umber", "umber", 0.9], pondman: ["pond-man", null, 1], shade: ["leftover", "looseend", 0.6],
};
export const artName = (id) => `fight/${FIG[id] ? FIG[id][0] : id}`;
export const TALL = (id) => ({ landlord: 128, tangle: 140, captain: 140, undertow: 140, umber: 150, pondman: 150, shade: 56, crab: 74, jelly: 78, toadstool: 84 }[id] || 100);

/* ---------- how big everybody is, next to everybody else ---------- */

// Heights in dots, standing, all to one scale: a cat's a cat and an ogre's an ogre.
export const HIGH = {
  hero: 36,
  hedgehog: 14, firefly: 15, cat: 20, bat: 19, cloud: 21, gnome: 23, imp: 23, flame: 24, snowman: 28, squire: 32, gargoyle: 38, bear: 40,
  crow: 20, toadstool: 20, jelly: 24, crab: 24, lampmoths: 24, paperwork: 26, shade: 22, cavewolf: 27, vulture: 29, woodwolf: 30, torchbearer: 32, deadwood: 34, echo: 36, skeleton: 36, snuffer: 38, halberdier: 42, nightwatch: 44, ogre: 50, longshadow: 50, sandgolem: 52, boiler: 52,
  captain: 100, undertow: 112, landlord: 124, tangle: 124, umber: 130, pondman: 150,
};

// A drawing that's bigger than that is made smaller here, dot by dot: each new dot
// takes the nearest of the drawing's own colours, and the edge stays ink. One that's
// already the right height goes on as it is.
const tmp = {};
const paper = (n) => { const c = (tmp[n] ||= make(420, 320)); const x = (c.x2 ||= c.getContext("2d", { willReadFrequently: true })); x.clearRect(0, 0, 420, 320); return x; };
const inks = new Map();
function lessen(name, k, draw, room) {
  const x = paper("a");
  draw(x, 210, 300);
  // Only the part it can reach, since reading pixels back is the slow bit.
  const X = Math.max(0, 210 - room[0]); const Y = Math.max(0, 300 - room[1]); const W = Math.min(420 - X, room[0] * 2); const H = Math.min(320 - Y, room[1] + 14);
  const d = x.getImageData(X, Y, W, H).data;
  const at = (i, j) => ((j - Y) * W + i - X) * 4;
  let [l, rt, top, low] = [420, -1, 320, -1];
  for (let j = Y; j < Y + H; j += 1) for (let i = X; i < X + W; i += 1) if (d[at(i, j) + 3] > 200) { if (i < l) l = i; if (i > rt) rt = i; if (j < top) top = j; if (j > low) low = j; }
  if (rt < l) return null;
  if (!inks.has(name)) {
    const n = new Map();
    for (let j = top; j <= low; j += 1) for (let i = l; i <= rt; i += 1) { const o = at(i, j); if (d[o + 3] > 200) { const c = (d[o] << 16) | (d[o + 1] << 8) | d[o + 2]; n.set(c, (n.get(c) || 0) + 1); } }
    const all = [...n].filter((e) => e[1] > 6).map(([c]) => [c >> 16, (c >> 8) & 255, c & 255]).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
    const ink = all[0];
    inks.set(name, { ink, lit: all.filter((c) => c[0] + c[1] + c[2] > ink[0] + ink[1] + ink[2] + 90) });
  }
  const { ink, lit } = inks.get(name);
  const x0 = Math.floor((l - 210) / k); const x1 = Math.ceil((rt + 1 - 210) / k); const y0 = Math.floor((top - 300) / k); const y1 = Math.ceil((low + 1 - 300) / k);
  const w = x1 - x0; const h = y1 - y0;
  const px = new Uint8Array(w * h * 4);
  const on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && px[(j * w + i) * 4 + 3];
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const [a0, a1, b0, b1] = [Math.round(210 + (x0 + i) * k), Math.round(210 + (x0 + i + 1) * k), Math.round(300 + (y0 + j) * k), Math.round(300 + (y0 + j + 1) * k)];
    let [n, m, cr, cg, cb] = [0, 0, 0, 0, 0];
    for (let b = b0; b < b1; b += 1) for (let a = a0; a < a1; a += 1) { if (a < X || b < Y || a >= X + W || b >= Y + H) continue; const o = at(a, b); if (d[o + 3] <= 200) continue; n += 1; if (Math.abs(d[o] - ink[0]) + Math.abs(d[o + 1] - ink[1]) + Math.abs(d[o + 2] - ink[2]) > 70) { m += 1; cr += d[o]; cg += d[o + 1]; cb += d[o + 2]; } }
    if (n < (a1 - a0) * (b1 - b0) * 0.5) continue;
    let c = ink;
    if (m >= n * 0.34) { let best = 1e9; cr /= m; cg /= m; cb /= m; for (const e of lit) { const z = (e[0] - cr) ** 2 + (e[1] - cg) ** 2 + (e[2] - cb) ** 2; if (z < best) { best = z; c = e; } } }
    const o = (j * w + i) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
  }
  const out = make(w, h);
  const y = out.getContext("2d");
  const im = y.createImageData(w, h);
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { if (!on(i, j)) continue; const o = (j * w + i) * 4; const c = on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1) ? [px[o], px[o + 1], px[o + 2]] : ink; im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; }
  y.putImageData(im, 0, 0);
  return { img: out, ox: -x0, oy: -y0 };
}
const reach = (kind, id, who) => { const b = whole(kind, id, who); return [Math.min(208, Math.round(Math.max(b.l, b.r) * 1.8 + 10)), Math.min(298, Math.round(b.tall * 1.4 + 10))]; };
// Everything somebody's about to do, made ahead, one drawing at a time, so nothing's made in the middle of a blow.
export function soon(list) {
  const jobs = [];
  for (const o of list) for (const [act, ms, each] of [["idle", 3200, 160], ["hurt", 400, 80], ["attack", 480, 80], ["wind", 280, 80]]) for (let t = 0; t < ms; t += each) jobs.push({ ...o, act, t });
  return jobs.sort((a, b) => ["idle", "hurt", "wind", "attack"].indexOf(a.act) - ["idle", "hurt", "wind", "attack"].indexOf(b.act));
}
const nowhere = () => (tmp.none ||= make(1, 1)).getContext("2d");
export const ready = (job) => one(nowhere(), job, 0, 0);
const FLAT = { white: "#fff6e0", dark: "#1c1636", hit: "#e4564e" };
const flat = (c, k) => { const o = make(c.width, c.height); const x = o.getContext("2d"); x.drawImage(c, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = FLAT[k]; x.fillRect(0, 0, o.width, o.height); return o; };

/* ---------- a drawing turned into something a canvas can stamp ---------- */

const [, , LIT] = tables({ look: "field", cloak: "cobalt" });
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
  const names = foes.map(artName);
  const ready = Promise.all([Look.want(names), area && Look.wantBack ? Look.wantBack(area) : 0]);
  try { await Promise.race([ready, new Promise((r) => { setTimeout(r, 2000); })]); } catch { /* the stand-ins will do */ }
}

// How long each act runs, in ms, and what the old drawings make of it.
const LONG = { idle: 1600, wind: 260, attack: 420, swing: 420, cast: 420, guard: 380, hurt: 380, trick: 560, fall: 700, ult: 1700, win: 1600, low: 1600 };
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

// How much room somebody takes up, standing still: left and right of their
// feet, and how tall. Measured from the drawing itself, once.
const sizes = new Map();
export function body(kind, id, who, more = 0) {
  const b = whole(kind, id, who);
  const k = HIGH[id] ? Math.max(1, b.tall / (HIGH[id] + more)) : 1;
  return k < 1.12 ? b : { l: Math.round(b.l / k), r: Math.round(b.r / k), tall: Math.round(b.tall / k), k };
}
function whole(kind, id, who) {
  const name = kind === "hero" ? `fight/hero-${who}` : kind === "pal" ? `fight/${id}` : artName(id);
  const drawn = has(name);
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
    for (let j = 0; j < 320; j += 1) for (let i = 0; i < 420; i += 1) if (d[(j * 420 + i) * 4 + 3] > 40) { if (i < l) l = i; if (i > r) r = i; if (j < top) top = j; }
    if (r < l) return b; // still on its way
    b = { l: 210 - l, r: r - 210 + 1, tall: 300 - top };
    if (id === "pondman") b = { ...b, l: Math.min(b.l, 100), r: Math.min(b.r, 90) }; // the others stand in front of him
  }
  sizes.set(key, b);
  return b;
}

/*
  one({ kind: "foe" | "pal" | "hero", id, act, t, ... }) draws somebody
  standing with their feet at x, y. Returns how tall they came out.
*/
export function one(ctx, o, x, y) {
  const { kind, id, act = "idle", t = 0, tint = null, gone = 0, alpha = 1, k = 1 } = o;
  const name = kind === "hero" ? `fight/hero-${o.who}` : kind === "pal" ? `fight/${id}` : artName(id);
  const small = body(kind, id, o.who, o.more).k;
  if (has(name) && small) {
    const state = o.state ? Object.values(o.state).map((v) => (v ? 1 : 0)).join("") : "";
    const idle = act === "idle" || act === "sleep";
    const each = idle ? 160 : 80; // nobody idling needs more than six looks a second
    const step = idle ? t % 3200 : t;
    const key = `small${name}|${(o.gear || []).join()}${o.more || 0}|${act}|${Math.floor(step / each)}|${o.mad ? 1 : 0}${o.charging ? 1 : 0}${state}`;
    const s = shelf.get(key) || lessen(name, small, (x, a, b) => Look.draw(x, name, a, b, { act, gear: o.gear, neck: o.neck, t: Math.floor(step / each) * each, charging: o.charging, mad: o.mad, state: o.state }), reach(kind, id, o.who));
    if (!s) return HIGH[id] + (o.more || 0); // still on its way
    if (!shelf.has(key)) kept(key, () => s);
    const how = tint ? (tint === "ink" ? "dark" : kind === "foe" ? "white" : "hit") : null;
    const img = how ? kept(`${key}${how}`, () => flat(s.img, how)) : s.img;
    ctx.save();
    ctx.globalAlpha = alpha * (1 - gone);
    ctx.drawImage(img, Math.round(x) - s.ox, Math.round(y) - s.oy);
    ctx.restore();
    return HIGH[id] + (o.more || 0);
  }
  if (has(name)) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - gone);
    Look.draw(ctx, name, Math.round(x), Math.round(y), { act, t, flash: tint ? (tint === "ink" ? "dark" : kind === "foe" ? "white" : "hit") : null, gear: o.gear, neck: o.neck, charging: o.charging, mad: o.mad, state: o.state });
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
    else d = draw(FIG[id][1], p, FIG[id][2] * k * Math.min(1, (HIGH[id] || 100) / TALL(id)));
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
export function place(ctx, area, w, h, floor, t) {
  if (Look && Look.backs && Look.backs[area]) { Look.back(ctx, area, t, { w, h, floor }); return; }
  ctx.drawImage(ground(area, w, h, floor), 0, 0);
}
export function ground(area, w, h, floor) {
  if (Look && Look.backs && Look.backs[area]) return kept(`look${area}${w}x${h}${floor}`, () => { const c = make(w, h); Look.back(c.getContext("2d"), area, 0, { w, h, floor }); return c; });
  return kept(`back${area}${w}x${h}${floor}`, () => { if (backdrop) return stamp(backdrop(PLACE[area] || "field", w, h, floor)); const c = make(w, h); const x = c.getContext("2d"); x.fillStyle = "#9fd0e8"; x.fillRect(0, 0, w, floor); x.fillStyle = "#8fc27a"; x.fillRect(0, floor, w, h - floor); return c; });
}

/* ---------- pictures for cards and small marks ---------- */

export function picture(id) { // "card:match", "keep:mug", "type:fire", "small:sword"
  return kept(`pic${id}`, () => {
    const [kind, what, extra] = id.split(":");
    if (kind === "work" && WORK[what]) { // a dark edge all round, so it reads on any ground
      const [cols, rows] = WORK[what]; const set = cols.split(" "); const g = rows.split("\n"); const c = make(13, 13); const x = c.getContext("2d");
      const on = (i, j) => g[j] && g[j][i] && g[j][i] !== "."; x.fillStyle = "#1c1636";
      for (let j = -1; j < 12; j += 1) for (let i = -1; i < 12; i += 1) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) x.fillRect(i + 1, j + 1, 1, 1);
      for (let j = 0; j < 11; j += 1) for (let i = 0; i < 11; i += 1) if (on(i, j)) { x.fillStyle = set[g[j][i] - 1]; x.fillRect(i + 1, j + 1, 1, 1); }
      return c;
    }
    const name = `pic/${kind}-${what}`;
    if (Look && Look.has && Look.has(name)) { const z = Look.size(name); const c = make(z.w, z.h); Look.pic(c.getContext("2d"), name, 0, 0); return c; }
    const s = kind === "card" ? panel(what) : kind === "keep" ? thing(extra ? `${what}:${extra}` : what, 0.42) : kind === "mini" ? thing(extra ? `${what}:${extra}` : what, 0.22) : small(what);
    return s ? stamp(s) : make(9, 9);
  });
}
// Somebody's portrait for a sheet, standing still.
export function portrait(o, w, h) { const c = make(w, h); const x = c.getContext("2d"); one(x, { act: "idle", t: 0, ...o }, w / 2, h - 4); return c; }
export { stamp as surface, make, LIT };
