/*
  Lamplight Keep: drawing a frame.

  Three pictures: a room seen from above, a fight, and a painted scene
  with the camera drifting over it. All of them are palette indices in
  one small buffer, with a second buffer of light laid over it, and then
  resolved to colour a cell at a time. Light only ever has three
  strengths, and the seams between them are ordered dither, like the
  portrait on the home page.
*/

import { Surface, IDX, LOOKS, BAYER, bayer, tables, grain } from "./pixels.js?v=k2";
import * as art from "./art.js?v=k2";
import { picture, small } from "./icons.js?v=k2";
import { thing } from "./pictures.js?v=k2";
import { CARDS } from "./cards.js?v=k2";
import { DRAW, PALS, draw, drawPal } from "./beasts.js?v=k2";
import { drawSmall, YOU, FOLK } from "./people.js?v=k2";
import * as G from "./grounds.js?v=k2";
import { backdrop, drawScene } from "./scenes.js?v=k2";
import { FOES } from "./foes.js?v=k2";
import { T, seenBy, tileAt, lampsLit, SPOILS, STEP, WAYS } from "./castle.js?v=k2";
import { boom, ULTS, HUES } from "./fx.js?v=k2";

const SIGN = { patrol: "sword", captain: "crown", treasure: "gift", camp: "brazier", shop: "coin", event: "odd", boss: "eye", roof: "moon" };
export const anyIcon = (id) => picture(id) || small(id) || thing(id, 0.2) || art.icon(id);
const ease = (t) => t * t * (3 - 2 * t);
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

/* ---------- sprites, kept once drawn ---------- */

const shelf = new Map();
function kept(key, fn) {
  let s = shelf.get(key);
  if (s) return s;
  s = fn();
  shelf.set(key, s);
  if (shelf.size > 900) shelf.delete(shelf.keys().next().value);
  return s;
}
const q = (v, n = 6) => Math.round((v || 0) * n) / n;
const SPIN = 16; // frames in a breath

export function foeSprite(id, pose, scale, tick = 0) {
  const t = (Math.floor(tick / 5) % SPIN) / SPIN;
  const p = { t: pose.s > 0.05 || pose.h > 0.05 || pose.u > 0.05 ? 0 : t, w: q(pose.w), s: q(pose.s), h: q(pose.h, 4), c: q(pose.c, 4), g: q(pose.g, 4), u: q(pose.u, 5), mad: pose.mad ? 1 : 0, blink: pose.blink ? 1 : 0, type: pose.type };
  return kept(`f${id}|${scale}|${Object.values(p).join()}`, () => draw(id, p, scale));
}
export function palSprite(id, pose, scale, tick = 0) {
  const t = (Math.floor(tick / 5) % SPIN) / SPIN;
  const p = { t, w: q(pose.w, 4), s: q(pose.s, 4), h: q(pose.h, 3), blink: pose.blink ? 1 : 0 };
  return kept(`p${id}|${scale}|${Object.values(p).join()}`, () => drawPal(PALS[id] ? id : "cat", p, scale));
}
export function person(id, view, pose, scale, tick = 0) {
  const p = { t: (Math.floor(tick / 6) % 12) / 12, step: q(pose.step, 3), w: q(pose.w, 4), s: q(pose.s, 4), h: q(pose.h, 3), c: q(pose.c, 3), blink: pose.blink ? 1 : 0, empty: !!pose.empty };
  return kept(`h${id === "hero" && YOU.her ? "her" : id}|${view}|${scale}|${Object.values(p).join()}`, () => drawSmall(id, view, p, scale));
}

// Where everybody stands in a fight, in cells, for this size of picture.
export function places(w, h, foes) {
  const floor = Math.round(h * 0.54);
  const across = foes === 1 ? [0.54] : foes === 2 ? [0.32, 0.74] : [0.19, 0.52, 0.84];
  const k = Math.min(1.5, Math.max(0.9, Math.min(w / 190, h / 128)));
  return {
    floor,
    k,
    size: [0.62, 0.62, 0.56, 0.47][foes] * k,
    foes: across.map((f, i) => [Math.round(w * f), floor + 13 + (foes === 3 && i === 1 ? 4 : 0)]),
    hero: [Math.round(w * 0.11), h - 5],
    allies: [0.34, 0.55, 0.76].map((f) => [Math.round(w * f), h - 9]),
  };
}

// What a body is doing, from what's been asked of it and for how long.
export function poseOf(o) {
  const p = { w: 0, s: 0, h: 0, c: 0, g: 0, u: 0, mad: o.raging, type: o.type || "shadow", push: 0, back: 0, flash: 0 };
  const a = o.anim;
  if (o.charge > 0) p.g = 1;
  if (!a) return p;
  const t = a.age / a.for;
  if (a.kind === "strike") { p.w = t < 0.42 ? ease(seg(t, 0, 0.36)) : 0; p.s = t < 0.42 ? 0 : 1 - ease(seg(t, 0.58, 1)); p.push = t < 0.42 ? -0.22 * p.w : p.s; }
  if (a.kind === "hurt") { p.h = 1 - ease(seg(t, 0.2, 1)); p.flash = a.age < 4 ? 1 : 0; p.back = p.h; }
  if (a.kind === "clever") p.c = Math.sin(t * Math.PI);
  if (a.kind === "gather") { p.g = Math.max(p.g, ease(seg(t, 0, 0.6))); p.c = Math.sin(t * Math.PI) * 0.4; }
  if (a.kind === "ult") { p.g = 1 - seg(t, 0.1, 0.2); p.u = t < 0.14 ? 0 : 1 - ease(seg(t, 0.8, 1)); p.push = p.u * 0.7; }
  if (a.kind === "fall") p.h = 1;
  return p;
}

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.size(192, 144);
    this.tableKey = "";
    this.walls = new Map();
  }

  // w and h are in cells of the picture, not in pixels of the screen.
  size(w, h) {
    if (this.buf && this.buf.w === w && this.buf.h === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.buf = new Surface(w, h);
    this.lum = new Float32Array(w * h);
    this.img = this.ctx.createImageData(w, h);
    this.out = new Uint32Array(this.img.data.buffer);
    this.walls = new Map();
  }

  light(x, y, r, strength = 1) {
    const { w, h } = this.buf;
    const x0 = Math.max(0, Math.floor(x - r));
    const x1 = Math.min(w - 1, Math.ceil(x + r));
    const y0 = Math.max(0, Math.floor(y - r));
    const y1 = Math.min(h - 1, Math.ceil(y + r));
    for (let py = y0; py <= y1; py += 1) for (let px = x0; px <= x1; px += 1) {
      const d = Math.hypot(px - x, (py - y) * 1.12) / r;
      if (d >= 1) continue;
      const v = (1 - d) * 3.4 * strength;
      const at = py * w + px;
      if (v > this.lum[at]) this.lum[at] = v;
    }
  }

  present(g, look) {
    const name = `${look}|${g.cloak}`;
    if (name !== this.tableKey) { this.tableKey = name; this.sets = tables({ look, cloak: g.cloak }); }
    const [dark, dim, lit] = this.sets;
    const { w, h, px } = this.buf;
    const { lum, out } = this;
    const fade = g.fade || 0;
    const black = dark[IDX.ink];
    for (let y = 0; y < h; y += 1) {
      const row = (y & 3) << 2;
      for (let x = 0; x < w; x += 1) {
        const at = y * w + x;
        const b = BAYER[row | (x & 3)];
        if (b < fade) { out[at] = black; continue; }
        const v = lum[at] + b / 16;
        out[at] = (v >= 2 ? lit : v >= 1 ? dim : dark)[px[at]];
      }
    }
    this.ctx.putImageData(this.img, 0, 0);
  }

  sparks(g, cx, cy) {
    for (const p of g.sparks) {
      const x = Math.round(p.x - cx);
      const y = Math.round(p.y - cy);
      this.buf.set(x, y, p.k);
      if (p.big) { this.buf.set(x + 1, y, p.k); this.buf.set(x, y + 1, p.k); this.buf.set(x + 1, y + 1, p.k); }
    }
  }

  /* ---------- a room ---------- */

  drawPlace(g) {
    const { buf, lum } = this;
    const { place: p, hero, tick } = g;
    const { look } = p;
    const L = LOOKS[look];
    const cx = Math.round(g.cam.x) + (g.shake ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(g.shake / 6) : 0);
    const cy = Math.round(g.cam.y);
    if (!p.ground) p.ground = G.paintGround(p, g.run ? g.run.seed : "x");
    const day = L.light >= 2 && !p.dark;
    lum.fill(p.dark ? 0 : L.light);
    buf.px.fill(IDX.ink);
    const gr = p.ground;
    buf.blit(gr, -gr.m - cx, -gr.m - cy);
    const at = (x, y) => [x * T - cx, y * T - cy];

    for (const i of p.gone) { const [x, y] = at(i % p.w, Math.floor(i / p.w)); buf.blit(G.hole(look), x, y); }
    // Everywhere somebody is looking, the floor says so.
    const drawn = new Map();
    const less = g.unseenBy();
    for (const f of p.foes) {
      if (f.gone || f.state === "alert") continue;
      for (const [x, y] of seenBy(p, f, less)) { const k = y * p.w + x; if (!drawn.has(k) || f.big) drawn.set(k, f.big || f.state === "hunt" ? "ember1" : "ember3"); }
    }
    for (const [k, c] of drawn) {
      const tx = k % p.w;
      const ty = Math.floor(k / p.w);
      const [sx, sy] = at(tx, ty);
      const edge = [!drawn.has(k - 1), !drawn.has(k + 1), !drawn.has(k - p.w), !drawn.has(k + p.w)];
      for (let j = 0; j < T; j += 1) for (let i = 0; i < T; i += 1) {
        const rim = (edge[0] && i === 0) || (edge[1] && i === 15) || (edge[2] && j === 0) || (edge[3] && j === 15);
        if (rim ? (i + j + (tick >> 2)) % 4 < 2 : ((i + j + (tick >> 3)) & 3) === 0 && (i & 1)) buf.set(sx + i, sy + j, c);
      }
      if (p.dark) this.light(sx + 8, sy + 8, 15, 0.8);
    }
    // The way you've been told to go, and where it ends.
    if (g.path && g.path.length) g.path.forEach(([x, y], i) => { if (i < g.path.length - 1) { const [a, b] = at(x, y); buf.rect(a + 6, b + 7, 4, 3, "ink"); buf.rect(a + 7, b + 7, 2, 2, "bone4"); } });
    if (g.mark) {
      const inset = (tick >> 3) % 2;
      const [x0, y0] = at(...g.mark);
      const n = T - 1 - inset * 2;
      for (const [a, b, dx, dy] of [[0, 0, 1, 1], [n, 0, -1, 1], [0, n, 1, -1], [n, n, -1, -1]]) for (let i = 0; i < 5; i += 1) { const x = x0 + inset + a; const y = y0 + inset + b; buf.set(x + dx * i, y, "bone4"); buf.set(x, y + dy * i, "bone4"); buf.set(x + dx * i, y + dy, "ink"); buf.set(x + dx, y + dy * i, "ink"); }
    }

    const list = [];
    const add = (s, x, base, lift = 0, flip = false, order = 0) => {
      const sx = Math.round(x - s.w / 2 - cx);
      const sy = Math.round(base - s.h - lift - cy);
      if (sx > buf.w || sy > buf.h || sx + s.w < 0 || sy + s.h < 0) return;
      list.push({ y: base + order, s, sx, sy, flip });
    };
    // A sprite that knows where its own feet are.
    const stand = (s, x, base, flip = false, order = 0, lift = 0) => {
      const sx = Math.round(x - (flip ? s.w - s.ox : s.ox) - cx);
      const sy = Math.round(base - s.oy - lift - cy);
      list.push({ y: base + order, s, sx, sy, flip });
    };
    const shade = (x, y, r) => { for (let i = -r; i <= r; i += 1) for (let j = -2; j <= 2; j += 1) if ((i / r) ** 2 + (j / 2.4) ** 2 < 1 && bayer(i + 64, j + 64) < 11) buf.set(Math.round(x - cx + i), Math.round(y - cy + j), "ink"); };

    for (const d of p.doors) {
      const x = d.x * T + 8;
      add(G.door(look, !!d.shut), x, 2 * T - 1, 0, false, -T);
      if (d.to) add(this.sign(d.to.type), x, T - 17, 0, false, 30);
      if (!day) this.light(x - cx, T - 4 - cy, 30, 0.95);
    }
    for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      const k = p.t[y][x];
      if (k === "." || k === "#" || k === ":") continue;
      const base = (y + 1) * T - 1;
      if (k === "o" || k === "b") {
        add(G.prop(look, k, x, y), x * T + 8, base);
        if (look === "halls" && k === "b") this.light(x * T + 8 - cx, y * T - cy, 34);
        if (look === "forest" && k === "b") this.light(x * T + 8 - cx, y * T + 4 - cy, 24, 0.8);
      } else if ("12G".includes(k)) add(G.gate(look, tileAt(p, x, y) !== "G"), x * T + 8, base, 0, false, tileAt(p, x, y) === "G" ? 0 : -14);
      else if (k === "H" && p.t[y - 1][x] !== "H" && p.t[y][x - 1] !== "H") {
        let n = 1;
        while (p.t[y + n][x] === "H") n += 1;
        add(G.house((x > p.w / 2 ? 1 : 0) + (y > p.h / 2 ? 2 : 0)), (x + 1) * T, (y + n) * T - 2);
      }
    }
    if (p.indoor && !p.dark && look !== "cellars") for (const x of [1, p.w - 2]) for (let y = 3; y < p.h; y += 5) this.light(x * T + 8 - cx, y * T + 8 - cy, 40, 0.8);
    for (const o of p.things) this.thing(o, g, add, stand, shade, cx, cy);
    for (const f of p.foes) this.foe(f, g, add, stand, shade, cx, cy, day);
    if (g.pebble) {
      const b = g.pebble;
      const t = b.age / b.for;
      const x = Math.round(b.x0 + (b.x1 - b.x0) * t - cx);
      const y = Math.round(b.y0 + (b.y1 - b.y0) * t - Math.sin(t * Math.PI) * 26 - cy);
      buf.rect(x, y, 3, 3, "stone2"); buf.set(x, y, "stone4"); buf.set(x + 2, y + 2, "stone0");
    }
    if (g.bird) this.bird(buf, Math.round(g.bird.x - cx), Math.round(g.bird.y - cy), tick);

    // You.
    const [hx, hy] = g.heroAt();
    if (!hero.hidden) {
      const moving = hero.go > 0;
      const st = moving ? Math.sin(((hero.steps % 2) + 1 - hero.go / hero.pace) * Math.PI) : 0;
      const s = person("hero", { u: "u", d: "d", l: "l", r: "l" }[hero.dir], { step: st, blink: tick % 190 < 6 }, 0.4, tick);
      shade(hx + 8, hy + 14, 7);
      stand(s, hx + 8, hy + 15, hero.dir === "r", 0.5);
    }
    // Long grass closes over your boots, and a curtain over the rest.
    if (tileAt(p, hero.x, hero.y) === "," && !hero.hidden) { const c = G.cover(look, (hero.x * 7 + hero.y * 3) % 3); add(c, hero.x * T + 8, (hero.y + 1) * T + 2, 0, (hero.x + hero.y) % 2 === 0, 2); }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) buf.blit(o.s, o.sx, o.sy, o.flip);
    this.weather(look, tick, cx, cy, p);
    this.sparks(g, cx, cy);
    if (!day && !hero.hidden) {
      const on = !p.dark || g.lantern;
      this.light(hx + 8 - cx, hy + 6 - cy, (p.dark ? (on ? 84 : 25) : 58) + ((tick >> 4) % 3) * 2, p.dark && !on ? 0.5 : 1.1);
    }
    this.present(g, look);
  }

  foe(f, g, add, stand, shade, cx, cy, day) {
    const { tick } = g;
    if (f.gone) return;
    const p = g.place;
    if (f.state === "lurk") { // only if you've the nose for it
      if (g.run && g.run.keeps.includes("nose")) for (const d of [-3, 2]) this.buf.rect(f.x * T + 8 + d - cx, f.y * T + 5 - cy, 2, tick % 120 < 8 ? 0 : 2, "ember3");
      return;
    }
    const part = f.go > 0 ? f.go / STEP : 0;
    const x = (f.x + (f.fx - f.x) * part) * T + 8;
    const y = (f.y + (f.fy - f.y) * part) * T + 15;
    if (f.face === "l" || f.face === "r") f.turned = f.face;
    const flip = f.turned === "r";
    const k = f.boss ? 0.46 : 0.31;
    const hop = f.go > 0 ? Math.abs(Math.sin(part * Math.PI * 2)) * 1.4 : 0;
    shade(x, y, f.boss ? 20 : 9);
    const back = { u: [0, 1], d: [0, -1], l: [1, 0], r: [-1, 0] }[f.face];
    f.party.slice(1).forEach((id, i) => stand(foeSprite(id, {}, k, tick + i * 31), x + back[0] * 7 + (back[1] ? (i ? 7 : -7) : 0), y - 2 + back[1] * 4 + (back[0] ? (i ? 4 : -4) : 0), flip, -1));
    stand(foeSprite(f.lead, { mad: f.state === "alert", w: f.state === "alert" ? 0.5 : 0, type: FOES[f.lead].type || "shadow", blink: tick % 170 < 6 }, k, tick), x, y, flip, 0, hop);
    if (f.state === "alert") add(this.mark("bang"), x, y - 30 - Math.min(4, tick % 7), 0, false, 60);
    else if (!f.boss) {
      if (!f.quiet) add(this.bubble(f.reward), x, y - 25 - ((tick >> 5) % 2), 0, false, 60);
      if (f.state === "heard") add(this.mark("what"), x + 12, y - 26, 0, false, 61);
    }
    if (!day) this.light(x - cx, y - 12 - cy, p.dark ? 16 : 24, 0.72);
    if (FOES[f.lead].type === "fire") this.light(x - cx, y - 12 - cy, 36);
  }

  mark(kind) {
    return kept(`mark${kind}`, () => { const s = new Surface(9, 13); const rows = kind === "bang" ? ["..###..", "..###..", "..###..", "..###..", "...#...", ".......", "..###..", "..###.."] : [".####..", "##..##.", "....##.", "...##..", "..##...", ".......", "..##...", "..##..."]; for (const pass of [0, 1]) rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === "#") { if (pass) s.set(x + 1, y + 2, kind === "bang" ? "ember2" : "ember4"); else for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) s.set(x + 1 + a, y + 2 + b, "ink"); } })); return s; });
  }

  bubble(id) {
    return kept(`bubble${id}`, () => {
      const p = anyIcon(SPOILS[id].icon);
      const s = new Surface(20, 21);
      s.rect(2, 0, 16, 16, "ink"); s.rect(0, 2, 20, 12, "ink"); s.rect(1, 1, 18, 14, "ink"); s.rect(8, 15, 4, 4, "ink"); s.rect(9, 18, 2, 2, "ink");
      s.rect(2, 1, 16, 14, "paper3"); s.rect(1, 2, 18, 12, "paper3"); s.rect(2, 13, 16, 1, "paper2"); s.rect(9, 15, 2, 3, "paper3");
      s.blit(p, Math.floor((20 - p.w) / 2), Math.floor((16 - p.h) / 2));
      return s;
    });
  }

  // A sign over a door, for people who can't knock.
  sign(type) {
    return kept(`sign${type}`, () => { const p = anyIcon(SIGN[type] || "odd"); const s = new Surface(20, 20); s.rect(0, 1, 20, 17, "ink"); s.rect(1, 2, 18, 15, "bark2"); s.rect(1, 2, 18, 1, "bark4"); s.rect(1, 16, 18, 1, "bark1"); s.rect(2, 4, 16, 11, "paper3"); s.rect(2, 14, 16, 1, "paper1"); s.blit(p, 10 - Math.floor(p.w / 2), 9 - Math.floor(p.h / 2)); s.rect(5, 0, 1, 2, "steel2"); s.rect(14, 0, 1, 2, "steel2"); return s; });
  }

  bird(buf, x, y, tick) {
    const up = (tick >> 3) % 2;
    for (const [a, b, k] of [[0, 0, "bone4"], [1, 0, "bone4"], [2, 1, "bone3"], [3, 1, "bone2"], [4, 1, "bone3"], [-1, 0, "ember3"], [5, 0, "bone2"]]) buf.set(x + a, y + b, k);
    for (let i = 1; i < 5; i += 1) { buf.set(x + 2, y + (up ? -i : i), "bone4"); buf.set(x + 1 + (i > 2 ? 0 : 1), y + (up ? -i : i), "bone3"); buf.set(x + 3, y + (up ? -i + 1 : i - 1), "bone2"); }
  }

  thing(o, g, add, stand, shade, cx, cy) {
    const { tick, place: p } = g;
    const x = o.x * T + 8;
    const base = (o.y + 1) * T - 1;
    const f = (tick >> 3) % 4;
    const glow = (dy, r, k = 1) => this.light(x - cx, base - dy - cy, r, k);
    switch (o.kind) {
      case "chest": add(G.chest(!!o.open, false), x, base); if (!o.open) glow(6, 24); break;
      case "cursed": add(G.chest(!!o.open, true), x, base); if (!o.open) { glow(6, 18, 0.8); const u = (tick % 60) / 60; this.buf.set(Math.round(x - cx + Math.sin(u * 7) * 5), Math.round(base - 12 - u * 14 - cy), "purple3"); } break;
      case "fire": add(o.used === "out" ? G.torch(false) : G.fire(f), x, base); glow(8, 74 + (f % 2) * 2, 1.15); break;
      case "torch": add(G.torch(!!o.open, o.open ? f : 0), x, base); if (o.open) glow(18, 60 + (f % 2) * 2, 1.1); break;
      case "lever": add(G.lever(p.lever ? 1 : 0), x, base); glow(6, 20, 0.7); break;
      case "way": add(G.way(WAYS[p.look][0], !!o.back), x, base, 0, false, o.back ? -10 : 0); glow(8, o.back ? 40 : 22, 0.9); break;
      case "fountain": add(G.fountain(f), x, base + 5); glow(28, 44); break;
      case "lamp": add(G.lamp(!!g.lampLit, g.lampLit ? f : 0), x, base); if (g.lampLit) glow(20, 150 + (f % 2) * 4, 1.3); else glow(20, 30, 0.7); break;
      case "princess": { const s = person("maren", "d", { blink: tick % 150 < 6, c: g.lampLit ? 1 : 0 }, 0.42, tick); shade(x, base, 7); stand(s, x, base); glow(10, 42); break; }
      case "peddler": { const s = person("peddler", "d", { blink: tick % 170 < 6 }, 0.42, tick); shade(x, base, 9); stand(s, x, base); glow(8, 46); break; }
      case "npc": {
        const k = o.look;
        if (FOLK[k]) { const s = person(k, o.face || "d", { blink: (tick + o.x * 40) % 180 < 6 }, 0.42, tick + o.x * 50); shade(x, base, 7); stand(s, x, base, o.flip); } else if (DRAW[k]) stand(foeSprite(k, {}, 0.31, tick), x, base); else if (PALS[k]) stand(palSprite(k, {}, 0.45, tick), x, base); else if (k === "well") add(G.way("well", false), x, base); else add(G.prop(p.look, "o", o.x, o.y), x, base);
        if (o.word && !o.used) add(this.mark("what"), x, base - 30 - ((tick >> 5) % 2), 0, false, 60);
        glow(8, 44);
        break;
      }
      default:
    }
  }

  // Whatever's in the air. It belongs to the place and not to you.
  weather(look, tick, cx, cy, p) {
    const { buf } = this;
    const { w, h } = buf;
    const n = { kingdom: 5, desert: 26, seaside: 10, forest: 14, field: 16, halls: 12, cellars: 9, tower: 12 }[look];
    for (let i = 0; i < n; i += 1) {
      const a = grain(i, 1, 151);
      const b = grain(i, 2, 151);
      const wrap = (v, m) => ((v % m) + m) % m;
      if (look === "desert") { const x = wrap(a * 999 + tick * (0.9 + b) - cx, w); const y = wrap(b * 777 + Math.sin(tick / 40 + i) * 5 - cy, h); buf.set(x | 0, y | 0, "floor4"); buf.set((x | 0) - 1, y | 0, "floor3"); if (i % 3 === 0) buf.set((x | 0) - 2, y | 0, "floor3"); } else if (look === "seaside") { const x = wrap(a * 999 + tick * 0.6 - cx, w); const y = wrap(b * 777 + tick * 0.2 - cy, h); buf.set(x | 0, y | 0, "bone4"); } else if (look === "forest" || look === "tower") { const x = wrap(a * 999 + Math.sin(tick / 90 + i * 2.1) * 16 - cx, w); const y = wrap(b * 777 + Math.cos(tick / 70 + i) * 12 - cy, h); if ((tick + i * 37) % 190 < 120) { buf.set(x | 0, y | 0, look === "forest" ? "gold4" : "glow3"); this.light(x, y, 8, 0.8); } } else if (look === "field") { const x = wrap(a * 999 + tick * (0.4 + b * 0.3) - cx, w); const y = wrap(b * 777 + tick * 0.25 + Math.sin(tick / 30 + i) * 6 - cy, h); buf.set(x | 0, y | 0, i % 3 ? "orange3" : "red2"); buf.set((x | 0) + ((tick >> 3) + i) % 2, (y | 0) + 1, "orange2"); } else if (look === "cellars") { const t = (tick + i * 47) % 160; const x = Math.floor(a * p.w * T) - cx; const y = Math.floor(b * p.h * T) - cy; if (t < 24) buf.set(x, y - 34 + Math.floor(t * 1.4), "soft4"); else if (t < 34) for (const d of [-1, 1]) buf.set(x + d * ((t - 22) >> 2), y, "soft3"); } else { const x = wrap(a * 999 + Math.sin(tick / 120 + i) * 14 - cx, w); const y = wrap(b * 777 - tick * 0.12 - cy, h); if ((tick + i * 31) % 150 < 100) buf.set(x | 0, y | 0, look === "halls" ? "gold4" : "bone4"); }
    }
  }

  /* ---------- a fight ---------- */

  wall(look, w, h, floor) {
    if (!this.walls.has(look)) this.walls.set(look, backdrop(look, w, h, floor));
    return this.walls.get(look);
  }

  // One body, with everything that's happening to it.
  body(s, x0, y0, { flash = 0, tint = "bone4", gone = 0, flip = false, sink = 0 } = {}) {
    const { buf } = this;
    const c0 = IDX[tint];
    for (let y = 0; y < s.h - sink; y += 1) for (let x = 0; x < s.w; x += 1) {
      const c = s.px[y * s.w + (flip ? s.w - 1 - x : x)];
      if (!c || (gone && bayer(x, y) < gone)) continue;
      buf.set(x0 + x, y0 + y + sink, flash ? c0 : c);
    }
  }

  drawFight(g) {
    const { buf, lum } = this;
    const { tick } = g;
    const m = g.stand; // the picture of the fight, as far as it's been told
    const { w, h } = buf;
    const { look } = g.place;
    const at = places(w, h, Math.max(1, m.foes.length));
    const sh = m.shake > 0 ? Math.min(7, Math.ceil(m.shake / 3)) : 0;
    const jx = sh ? Math.round(Math.sin(tick * 2.3) * sh) : 0;
    const jy = sh ? Math.round(Math.cos(tick * 1.9) * sh * 0.6) : 0;
    const wall = this.wall(look, w, h, at.floor);
    if (sh) { buf.px.fill(IDX.ink); buf.blit(wall, jx, jy); } else buf.px.set(wall.px);
    const L = LOOKS[look];
    const grim = m.foes.some((f) => f.raging && !f.gone);
    const gather = m.foes.some((f) => f.charge > 0 && !f.gone);
    m.gloom = (m.gloom || 0) + ((gather ? 1 : 0) - (m.gloom || 0)) * 0.06;
    lum.fill(Math.max(0.1, (L.light >= 2 && !grim ? 2 : 0.98) - m.gloom * 1.7));
    const shadow = (x, y, r) => { for (let i = -r; i <= r; i += 1) for (let j = -4; j <= 4; j += 1) if ((i / r) ** 2 + (j / 4) ** 2 < 1 && bayer(i + 64, j + 64) < 12) buf.set(x + i, y + j, "ink"); };
    m.foes.forEach((f, i) => {
      const [bx, by] = at.foes[i];
      f.x = bx;
      f.y = by;
      if (f.gone >= 16) return;
      const p = poseOf(f);
      let k = Math.min(at.size, f.boss ? (by - 1) / 150 : 1);
      if (p.push > 0.02) k *= 1 + Math.round(p.push * 4) * 0.045; // it comes at you
      k = Math.round(k * 100) / 100;
      const s = foeSprite(f.id, { ...p, blink: (tick + i * 70) % 170 < 6 }, k, tick + i * 23);
      const fx = bx + jx + Math.round(p.back * 6 + (p.h > 0.3 && (tick >> 1) % 2 ? 2 : 0) - p.push * 7);
      const fy = by + jy + Math.round(p.push * 11 - p.back * 2);
      if (!f.gone) shadow(bx + jx, by + jy, Math.round(34 * k));
      f.top = fy - Math.round(Math.min(s.oy, (f.boss ? 150 : 108) * k));
      f.mid = fy - Math.round((f.boss ? 66 : 46) * k);
      this.body(s, fx - s.ox, fy - s.oy, { flash: p.flash, tint: f.tint || "bone4", gone: f.gone, sink: f.gone ? Math.round(f.gone * 1.2) : 0 });
      const cy = f.mid;
      if (f.block) for (let a = 0; a < 90; a += 1) { if ((a + (tick >> 2)) % 5 === 0) continue; const z = (a / 90) * Math.PI * 2; const r = 46 * k; buf.set(Math.round(fx + Math.cos(z) * r), Math.round(cy + Math.sin(z) * r), a % 5 < 3 ? "ice3" : "ice4"); buf.set(Math.round(fx + Math.cos(z) * (r - 1)), Math.round(cy + Math.sin(z) * (r - 1)), "ice2"); }
      if (!f.gone) this.ills(f, fx, fy, k, tick);
      if (f.charge > 0) for (let n = 0; n < 22; n += 1) { const u = ((tick * 1.4 + n * 17) % 64) / 64; const a = n * 2.4 + tick / 90; const r = (1 - u) * 78 * k + 6; const c = HUES[f.type] || HUES.plain; buf.rect(Math.round(fx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), u > 0.6 ? 2 : 1, u > 0.6 ? 2 : 1, c[n % 3 ? 1 : 0]); }
      if (m.target === f.uid && m.foes.filter((o) => !o.gone).length > 1 && !f.gone) { const y = f.top - 7 + ((tick >> 4) % 2); for (let n = 0; n < 6; n += 1) buf.rect(bx - 6 + n, y + n, 13 - n * 2, 1, "ink"); for (let n = 0; n < 4; n += 1) buf.rect(bx - 4 + n, y + 1 + n, 9 - n * 2, 1, "ember3"); }
      this.light(fx, cy, 74 * k + (f.charge > 0 ? Math.sin(tick / 6) * 6 : 0), f.charge > 0 ? 0.8 : 1.05);
    });
    // You, and whoever's come with you.
    const [hx, hy] = at.hero;
    m.hx = hx;
    m.hy = hy;
    m.hs = at.k;
    const a = m.anim;
    const hp = { blink: tick % 190 < 6 };
    if (a && a.kind === "strike") { const t = a.age / a.for; hp.w = t < 0.35 ? ease(seg(t, 0, 0.3)) : 0; hp.s = t < 0.35 ? 0 : 1 - ease(seg(t, 0.5, 1)); }
    if (a && a.kind === "cast") hp.w = Math.sin((a.age / a.for) * Math.PI);
    if (a && a.kind === "hurt") hp.h = 1 - ease(a.age / a.for);
    const hs = Math.round(0.62 * at.k * 100) / 100;
    const s = person("hero", "u", hp, hs, tick);
    const ho = Math.round((hp.s || 0) * 9 - (hp.h || 0) * 5);
    shadow(hx, hy, Math.round(17 * at.k));
    this.body(s, hx - s.ox + ho + jx + (hp.h > 0.3 && (tick >> 1) % 2 ? 2 : 0), hy - s.oy - Math.round((hp.s || 0) * 6) + jy, { flash: a && a.kind === "hurt" && a.age < 5, tint: "red3" });
    this.light(hx + 8, hy - 16, 62 * at.k + ((tick >> 4) % 3) * 2, 0.95);
    if (m.block) { const r = (30 + Math.min(8, Math.floor(m.block / 5))) * at.k; for (let i = 0; i < 70; i += 1) { if ((i + (tick >> 2)) % 6 === 0) continue; const z = Math.PI + (i / 70) * Math.PI; for (const d of [0, 1]) buf.set(Math.round(hx + Math.cos(z) * (r - d)), Math.round(hy - 14 + Math.sin(z) * (r - d) * 1.1), d ? "ice2" : i % 4 ? "ice3" : "ice4"); } }
    m.allies.forEach((o, i) => {
      if (!at.allies[i] || o.gone >= 16) return;
      const [ax, ay] = at.allies[i];
      const p = poseOf(o);
      const c = palSprite(o.id, { ...p, blink: (tick + i * 50) % 160 < 6 }, Math.round(0.56 * at.k * 100) / 100, tick + i * 19);
      const x = ax + Math.round(p.push * 12 - p.back * 5) + jx;
      const y = ay - Math.round(Math.max(0, p.push) * 9) + jy;
      o.x = ax;
      o.y = ay;
      o.mid = ay - 14;
      shadow(ax, ay, Math.round(13 * at.k));
      this.body(c, x - c.ox, y - c.oy, { flash: p.flash, tint: "red3", gone: o.gone });
      this.light(ax, ay - 8, o.id === "imp" || o.id === "firefly" ? 44 : 28, 0.9);
    });
    (m.traps || []).forEach((id, i) => { const c = thing((CARDS[id] && CARDS[id].icon) || "snare", 0.24); if (c) buf.blit(c, Math.round(w * 0.24) + i * 13, at.floor + 26 - (tick >> 5) % 2); });
    for (const b of m.beams) { // something thrown, and what it leaves behind it
      const t = 1 - b.left / b.for;
      for (let n = 0; n < 9; n += 1) { const u = Math.max(0, t - n * 0.045); const x = Math.round(b.x0 + (b.x1 - b.x0) * u); const y = Math.round(b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * b.arc); const z = n < 2 ? 4 : n < 5 ? 3 : 2; buf.rect(x - (z >> 1), y - (z >> 1), z, z, b.k[Math.min(b.k.length - 1, n >> 1)]); if (!n) this.light(x, y, 26); }
    }
    for (const e of m.fx) boom(this, e, tick);
    this.sparks(g, 0, 0);
    if (m.ult) ULTS[m.ult.id](this, m.ult.age / m.ult.for, tick, m, at);
    for (const n of m.floats) this.number(n);
    if (m.hurt > 0) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const d = Math.max(Math.abs(x - w / 2) / (w / 2), Math.abs(y - h / 2) / (h / 2)); if (d > 0.72 && bayer(x, y) < (d - 0.72) * 4 * m.hurt) buf.px[y * w + x] = IDX.red1; }
    if (m.white > 0) for (let i = 0; i < buf.px.length; i += 1) if (bayer(i % w, Math.floor(i / w)) < m.white) buf.px[i] = IDX[m.whiteKey || "bone4"];
    this.present(g, look);
  }

  ills(f, fx, fy, k, tick) {
    const { buf } = this;
    const high = 88 * k;
    if (f.burn) for (let n = 0; n < Math.min(12, 3 + f.burn); n += 1) { const t = (tick + n * 13) % 44; const x = Math.round(fx + (((n * 17) % 56) - 28) * k * 1.3 + Math.sin(t / 5 + n) * 2); const y = Math.round(fy - 6 - (t / 44) * high); buf.rect(x, y, t < 22 ? 2 : 1, t < 22 ? 3 : 2, t < 12 ? "ember4" : t < 26 ? "ember3" : "ember1"); if (t < 26) this.light(x, y, 9); }
    if (f.chill) for (let n = 0; n < Math.min(10, 3 + f.chill * 2); n += 1) { const t = (tick + n * 19) % 70; const x = Math.round(fx + (((n * 13) % 60) - 30) * k * 1.3 + Math.sin(t / 9 + n) * 3); const y = Math.round(fy - high + (t / 70) * high); for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) buf.set(x + a, y + b, a || b ? "ice3" : "ice4"); }
    if (f.shock && (tick >> 2) % 9 < 3) { let x = fx + ((tick * 7) % 50) - 25; let y = fy - high; for (let n = 0; n < 7; n += 1) { const nx = x + ((n * 11 + tick) % 13) - 6; const ny = y + high / 8; buf.line(Math.round(x), Math.round(y), Math.round(nx), Math.round(ny), "gold4"); x = nx; y = ny; } }
    if (f.stun) for (let n = 0; n < 4; n += 1) { const a = tick / 14 + n * 1.57; const x = Math.round(fx + Math.cos(a) * 24 * k * 1.4); const y = Math.round(f.top + 5 + Math.sin(a) * 5); buf.rect(x - 1, y, 3, 1, "gold4"); buf.rect(x, y - 1, 1, 3, "gold4"); }
    if (f.thorns) for (let n = 0; n < Math.min(9, f.thorns + 2); n += 1) { const a = Math.PI + (n / 8) * Math.PI; const r = 40 * k; const x = Math.round(fx + Math.cos(a) * r * 1.1); const y = Math.round(fy - 8 + Math.sin(a) * r * 0.3); buf.line(x, y, Math.round(x + Math.cos(a) * 5), y - 5, "leaf1"); buf.set(Math.round(x + Math.cos(a) * 5), y - 5, "leaf4"); }
  }

  // Damage, in figures you can read from the back of the room.
  number(n) {
    const { buf } = this;
    const pop = n.age < 5 ? 1 + (5 - n.age) * 0.12 : 1;
    const k = Math.max(1, Math.round((n.big ? 3 : n.small ? 1 : 2) * pop));
    const y = Math.round(n.y - Math.min(18, n.age * 0.9) + Math.max(0, n.age - 20) * -0.25);
    const key = `num${n.text}${n.k}`;
    const s = kept(key, () => { const t = new Surface(String(n.text).length * 4 + 3, 9); art.figureText(t, n.text, Math.floor((String(n.text).length * 4 - 1) / 2) + 1, 1, n.k, "ink"); return t; });
    const x0 = Math.round(n.x - (s.w * k) / 2) + Math.round(Math.sin(n.age / 2) * (n.big && n.age < 10 ? 2 : 0));
    const out = n.age > n.for - 10 ? 16 - (n.for - n.age) * 1.6 : 0;
    for (let j = 0; j < s.h * k; j += 1) for (let i = 0; i < s.w * k; i += 1) { const c = s.px[Math.floor(j / k) * s.w + Math.floor(i / k)]; if (c && !(out && bayer(i, j) < out)) buf.set(x0 + i, y + j, c); }
  }

  /* ---------- a painted scene ---------- */

  drawStory(g) {
    const c = g.cut;
    this.lum.fill(2);
    const look = drawScene(this.buf, c.id, g.tick, c.pan, c.look || {});
    this.present({ cloak: g.cloak, fade: Math.max(g.fade || 0, c.fade || 0) }, look);
  }
}
