/*
  The Long Road to Dawnspire: the picture of a fight.

  One small canvas, a whole number of screen pixels to a cell. It draws
  from `m`, the fight as far as it's been told, and knows no rules.
  You're on the left and they're on the right. On a tall screen they
  stand further back, up the picture, so everybody still fits.
*/

import { Surface, IDX, bayer, grain } from "./pixels.js?v=k2";
import { boom, ULTS, HUES } from "./fx.js?v=k2";
import * as art from "./art.js?v=k2";
import { one, body, ground, picture, long, make, LIT, surface, TALL } from "./figures.js?v=k2";
import { CARDS } from "./cards.js?v=k2";

const hex = (k) => { const v = LIT[IDX[k]]; return `rgb(${v & 255},${(v >> 8) & 255},${(v >> 16) & 255})`; };
const colours = new Map();
export const col = (k) => { if (!colours.has(k)) colours.set(k, hex(k)); return colours.get(k); };
export const hue = (t) => HUES[t || "plain"] || HUES.plain;

// How many cells wide and tall the picture has to be for these ones.
const bodies = (foes) => (foes.length ? foes : [{ id: "ogre" }]).map((f) => body("foe", f.id));
export function room(foes, shape) {
  const b = bodies(foes);
  const wide = b.reduce((n, o) => n + o.l + o.r, 0);
  const tall = Math.max(...b.map((o) => (o.tall > 140 ? Math.min(o.tall, 160) - 24 : o.tall))); // big ones may fill the sky
  // On a tall screen they stand behind you and may overlap a little.
  return shape < 1.05 ? [b.length === 1 ? Math.min(195, wide * 0.94) : wide * 0.72, tall + 110] : [104 + wide * 0.86 + 10, tall + 30];
}

// under: how many cells to leave below their feet for a name and a bar.
export function layout(w, h, foes, boss = false, under = 30) {
  const tall = h > w * 0.95;
  const b = bodies(foes);
  const left = tall ? 4 : Math.max(104, Math.round(w * 0.22));
  const right = w - (tall ? 4 : 10);
  const wide = b.reduce((n, o) => n + o.l + o.r, 0);
  // Side by side if there's room, closer together if there isn't.
  const space = right - left;
  const slack = space - wide;
  const between = b.length > 1 ? Math.min(26, slack / (b.length - 1)) : 0;
  let x = b.length > 1 ? (slack > 0 ? right - wide - between * (b.length - 1) - (tall ? Math.max(0, slack - between * (b.length - 1)) / 2 : Math.max(0, slack - between * (b.length - 1)) * 0.35) : left) : Math.max(left, tall ? w * 0.6 - wide / 2 : left + slack * 0.6);
  if (b.length === 1 && x + wide > right) x = right - wide;
  const most = Math.max(...b.map((o) => o.tall));
  const y = tall ? Math.max(most + 26, Math.min(Math.round(h * 0.55), h - under - 90)) : h - under - 2;
  const at = b.map((o, i) => { const c = x + o.l; x += o.l + o.r + between; return [Math.round(c), y - (b.length > 1 && i % 2 === 0 ? (tall ? 10 : 7) : 0)]; });
  const gap = b.length > 1 ? Math.min(...at.slice(1).map((p, i) => p[0] - at[i][0])) : 200;
  const floor = Math.round(tall ? Math.min(h * 0.42, y - 34) : Math.min(h * 0.54, y - 30));
  if (tall) return { tall, floor, gap, foes: at, hero: [Math.round(w * 0.19), h - 5], pals: [0.42, 0.58, 0.74, 0.9, 0.5].map((a, i) => [Math.round(w * a), h - (i === 4 ? 26 : 8 + (i % 2) * 7)]) };
  return { tall, floor, gap, foes: at, hero: [Math.round(Math.min(w * 0.13, 70)), h - 10], pals: [0.25, 0.33, 0.41, 0.29, 0.37].map((a, i) => [Math.round(w * a), h - 10 - (i > 2 ? 22 : (i % 2) * 7)]) };
}

export class FightView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.w = 0;
  }

  size(w, h) {
    if (this.w === w && this.h === h) return;
    this.w = w;
    this.h = h;
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx.imageSmoothingEnabled = false;
    this.fx = { buf: new Surface(w, h), lum: new Float32Array(1), light() {} };
    this.over = make(w, h);
    this.octx = this.over.getContext("2d");
    this.img = this.octx.createImageData(w, h);
    this.px = new Uint32Array(this.img.data.buffer);
  }

  rect(x, y, w, h, k) { this.ctx.fillStyle = col(k); this.ctx.fillRect(Math.round(x), Math.round(y), w, h); }

  shade(x, y, r) {
    const { ctx } = this;
    ctx.fillStyle = "rgba(24,18,52,.34)";
    for (let j = -4; j <= 4; j += 1) { const v = Math.round(r * Math.sqrt(1 - (j / 4.6) ** 2)); ctx.fillRect(Math.round(x) - v, Math.round(y) + j, v * 2, 1); }
  }

  draw(m, tick) {
    const { ctx, w, h } = this;
    const at = layout(w, h, m.foes, m.boss, m.under);
    m.at = at;
    const sh = m.shake > 0 ? Math.min(6, Math.ceil(m.shake / 3)) : 0;
    const jx = sh ? Math.round(Math.sin(tick * 2.3) * sh) : 0;
    const jy = sh ? Math.round(Math.cos(tick * 1.9) * sh * 0.6) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#1a1532";
    ctx.fillRect(0, 0, w, h);
    ctx.translate(jx, jy);
    ctx.drawImage(ground(m.area, w, h, at.floor), 0, 0);

    // Something enormous being gathered takes the daylight with it.
    const gather = m.foes.some((f) => f.charge > 0 && !f.gone);
    const grim = m.foes.some((f) => f.raging && !f.gone);
    m.gloom = (m.gloom || 0) + ((gather ? 0.5 : grim ? 0.2 : 0) - (m.gloom || 0)) * 0.06;
    if (m.gloom > 0.02) { ctx.fillStyle = `rgba(22,14,52,${m.gloom.toFixed(2)})`; ctx.fillRect(-8, -8, w + 16, h + 16); }
    if (m.water > 0) this.tide(m, tick, at);

    m.foes.forEach((f, i) => this.foe(m, f, i, at, tick));
    (m.traps || []).slice(0, 6).forEach((id, i) => { const c = picture(`mini:${(CARDS[id] && CARDS[id].icon) || "snare"}`); const x = Math.round(at.hero[0] + (at.tall ? 20 : 34) + i * 15); const y = at.hero[1] - 58 - ((tick >> 5) + i) % 2; ctx.drawImage(c, x, at.tall ? y : at.hero[1] - 4 - c.height); });
    m.pals.forEach((o, i) => this.pal(o, at.pals[i] || at.pals[4], tick, i));
    this.hero(m, at, tick);

    for (const b of m.beams) { // something thrown, and what it leaves behind it
      const t = 1 - b.left / b.for;
      for (let n = 0; n < 10; n += 1) { const u = Math.max(0, t - n * 0.04); const x = b.x0 + (b.x1 - b.x0) * u; const y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * b.arc; const z = n < 2 ? 5 : n < 5 ? 4 : 2; this.rect(x - (z >> 1), y - (z >> 1), z, z, b.k[Math.min(b.k.length - 1, n >> 1)]); }
    }
    for (const p of m.sparks) { this.rect(p.x, p.y, p.big ? 3 : 2, p.big ? 3 : 2, p.k); }
    if (m.fx.length || m.ult) {
      const { buf } = this.fx;
      buf.px.fill(0);
      for (const e of m.fx) boom(this.fx, e, tick);
      if (m.ult && ULTS[m.ult.id]) ULTS[m.ult.id](this.fx, m.ult.age / m.ult.for, tick, m, at);
      const { px } = this;
      for (let i = 0; i < px.length; i += 1) px[i] = buf.px[i] ? LIT[buf.px[i]] : 0;
      this.octx.putImageData(this.img, 0, 0);
      ctx.drawImage(this.over, 0, 0);
    }
    for (const n of m.floats) this.number(n);
    if (m.hurt > 0) { ctx.fillStyle = `rgba(201,52,60,${Math.min(0.5, m.hurt / 30).toFixed(2)})`; const e = Math.round(8 + m.hurt / 2); ctx.fillRect(-8, -8, w + 16, e + 8); ctx.fillRect(-8, h - e, w + 16, e + 8); ctx.fillRect(-8, 0, e + 8, h); ctx.fillRect(w - e, 0, e + 8, h); }
    if (m.white > 0) { ctx.globalAlpha = Math.min(0.75, m.white / 12); ctx.fillStyle = col(m.whiteKey || "bone4"); ctx.fillRect(-8, -8, w + 16, h + 16); ctx.globalAlpha = 1; }
    if (m.dark > 0) { ctx.globalAlpha = Math.min(1, m.dark); ctx.fillStyle = "#120d2b"; ctx.fillRect(-8, -8, w + 16, h + 16); ctx.globalAlpha = 1; }
  }

  tide(m, tick, at) {
    const { ctx, w, h } = this;
    const up = Math.min(1, m.water / 5);
    m.level = (m.level || 0) + (up - (m.level || 0)) * 0.05;
    const y0 = h - m.level * (h - at.floor) * 0.9;
    ctx.fillStyle = "rgba(60,120,170,.5)";
    ctx.fillRect(-8, y0, w + 16, h - y0 + 8);
    for (let x = -8; x < w + 8; x += 1) { const y = Math.round(y0 + Math.sin(x / 15 + tick / 14) * 2 + Math.sin(x / 6 - tick / 9)); ctx.fillStyle = col("ice4"); ctx.fillRect(x, y, 1, 2); }
  }

  foe(m, f, i, at, tick) {
    const { ctx } = this;
    const [bx, by] = at.foes[Math.min(i, at.foes.length - 1)];
    if (f.shown === undefined) f.shown = bx;
    f.shown += (bx - f.shown) * 0.2;
    const x0 = f.shown;
    f.x = Math.round(x0);
    f.y = by;
    if (f.gone >= 1) return;
    const a = f.anim;
    const ms = a ? a.age * 16.67 : 0;
    let act = a ? a.act : f.asleep ? "sleep" : f.up ? "up" : f.coat ? "open" : "idle";
    let push = 0;
    let lift = f.up ? -16 - Math.sin(tick / 16 + i) * 3 : 0;
    if (a) {
      const u = Math.min(1, ms / (a.long || 1));
      if (act === "wind") push = 5 * u;
      if (act === "attack") {
        const go = (1 - Math.max(0, (u - 0.4) / 0.6)) * (u < 0.12 ? u / 0.12 : 1);
        if (at.tall) { push = Math.max(-14, Math.min(14, (at.hero[0] - x0) / 5)) * go; lift += 20 * go; } else push = -18 * go;
      }
      if (act === "hurt") push = 6 * (1 - u) + (u < 0.5 && (tick >> 1) % 2 ? 2 : 0);
      if (act === "ult") push = -10 * Math.sin(u * Math.PI);
      if (f.up) lift *= act === "attack" ? 0.3 : 1;
    }
    if (f.stun || f.solid) act = "idle";
    const still = f.stun || f.solid;
    const sway = still || a ? 0 : Math.round(Math.sin(tick / 26 + i * 1.7) * 0.8);
    this.shade(x0, by, f.boss ? 46 : 26);
    const tall = one(ctx, { kind: "foe", id: f.id, act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.types && f.types[0], state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone }, x0 + push + sway, by + lift);
    if (a && a.act === "hurt" && a.age < 5) one(ctx, { kind: "foe", id: f.id, act, t: ms, mad: f.raging, type: f.types && f.types[0], tint: f.tint || "bone4" }, x0 + push + sway, by + lift);
    f.tall = f.tall || body("foe", f.id).tall || tall;
    f.top = by + lift - f.tall;
    f.mid = by + lift - Math.round(f.tall * 0.5);
    if (f.lit && f.types && f.types.includes("shadow")) for (let n = 0; n < 10; n += 1) { const z = n * 0.63 + tick / 40; this.rect(x0 + Math.cos(z) * 34, f.mid + Math.sin(z) * f.tall * 0.55, 2, 2, n % 2 ? "glow4" : "gold4"); }
    if (f.solid) { ctx.fillStyle = "rgba(170,220,250,.45)"; ctx.fillRect(Math.round(x0 - 30), f.top - 2, 60, f.tall + 4); this.rect(x0 - 30, f.top - 2, 60, 2, "ice4"); this.rect(x0 - 30, f.top - 2, 2, f.tall + 4, "ice4"); this.rect(x0 - 20, f.top + 8, 3, 22, "bone4"); }
    if (f.block) this.ring(x0, f.mid, 36, f.tall * 0.55, tick, "ice3", "ice4");
    if (f.guard) this.board(x0 - 32, by + lift - 58, tick);
    if (!f.gone) this.ills(f, x0, by + lift, f.tall, tick);
    if (f.asleep && tick % 70 < 60) for (let n = 0; n < 2; n += 1) { const u = ((tick + n * 35) % 70) / 70; this.word("z", x0 + 14 + u * 16, f.top + 6 - u * 16); }
    if (f.charge > 0) for (let n = 0; n < 26; n += 1) { const u = ((tick * 1.4 + n * 17) % 64) / 64; const z = n * 2.4 + tick / 90; const r = (1 - u) * 78 + 6; const c = hue(f.types && f.types[0]); const s = u > 0.6 ? 3 : 2; this.rect(x0 + Math.cos(z) * r, f.mid + Math.sin(z) * r * 0.8, s, s, c[n % 3 ? 1 : 0]); }
    for (let n = 0; n < (f.eaten || 0) && n < 4; n += 1) { const z = tick / 30 + n * 1.6; this.rect(x0 + Math.cos(z) * 8 - 1, f.mid + Math.sin(z) * 5, 4, 4, "gold4"); this.rect(x0 + Math.cos(z) * 8, f.mid + Math.sin(z) * 5 + 1, 2, 2, "bone4"); }
    if (m.target === f.uid && m.many) { const y = f.top - 10 + ((tick >> 4) % 2); for (let n = 0; n < 6; n += 1) this.rect(x0 - 6 + n, y + n, 13 - n * 2, 1, "ink"); for (let n = 0; n < 4; n += 1) this.rect(x0 - 4 + n, y + 1 + n, 9 - n * 2, 1, "red3"); }
  }

  // The shield it's behind, if it's behind one.
  board(x, y, tick) {
    const b = (tick >> 5) % 2;
    this.rect(x - 1, y + b, 18, 40, "ink"); this.rect(x, y + 1 + b, 16, 38, "steel2"); this.rect(x, y + 1 + b, 4, 38, "steel3"); this.rect(x + 12, y + 1 + b, 4, 38, "steel1"); this.rect(x + 5, y + 16 + b, 6, 7, "steel4");
  }

  ring(x, y, rx, ry, tick, a, b) { for (let i = 0; i < 84; i += 1) { if ((i + (tick >> 2)) % 6 === 0) continue; const z = (i / 84) * Math.PI * 2; this.rect(x + Math.cos(z) * rx, y + Math.sin(z) * ry, 2, 2, i % 5 < 3 ? a : b); } }

  hero(m, at, tick) {
    const { ctx } = this;
    const [hx, hy] = at.hero;
    const a = m.anim;
    const ms = a ? a.age * 16.67 : 0;
    const u = a ? Math.min(1, ms / (a.long || 1)) : 0;
    const act = a ? a.act : m.hp < m.max * 0.34 ? "low" : "idle";
    let push = 0;
    if (act === "swing") push = 14 * Math.sin(Math.min(1, u * 1.1) * Math.PI);
    if (act === "hurt") push = -7 * (1 - u) + (u < 0.5 && (tick >> 1) % 2 ? 2 : 0);
    m.hx = hx;
    m.hy = hy;
    this.shade(hx, hy, 22);
    const sway = a ? 0 : Math.round(Math.sin(tick / 30) * 0.7);
    const more = { kind: "hero", id: "hero", who: m.who, gear: m.gear, neck: m.neck, act, t: a ? ms : tick * 16.67, blink: tick % 190 < 6 };
    const tall = one(ctx, more, hx + push + sway, hy);
    m.tall = m.tall || Math.min(120, tall);
    if (act === "hurt" && a.age < 5) one(ctx, { ...more, tint: "red3" }, hx + push, hy);
    if (m.lit) { const y = hy - m.tall * 0.75; for (let n = 0; n < 12; n += 1) { const v = ((tick + n * 9) % 40) / 40; this.rect(hx + 24 + Math.sin(n * 2 + tick / 9) * (5 - v * 4), y - v * 24, v < 0.5 ? 4 : 2, v < 0.5 ? 4 : 2, v < 0.3 ? "glow4" : v < 0.6 ? "ember4" : "ember2"); } this.rect(hx + 24, y, 3, 22, "bark1"); }
    if (m.block) this.ring(hx, hy - m.tall * 0.5, 28 + Math.min(8, m.block / 4), m.tall * 0.58, tick, "ice3", "ice4");
    const me = m.me || {};
    if (me.burn || me.chill || me.shock) this.ills({ burn: me.burn, chill: me.chill, shock: me.shock }, hx, hy, m.tall, tick);
    if (me.power) for (let n = 0; n < Math.min(10, me.power); n += 1) { const v = ((tick + n * 11) % 50) / 50; this.rect(hx - 18 + ((n * 13) % 36), hy - v * m.tall, 2, 3, v < 0.5 ? "red3" : "red4"); }
  }

  pal(o, [x, y], tick, i) {
    if (o.gone >= 1) return;
    const a = o.anim;
    const ms = a ? a.age * 16.67 : 0;
    const u = a ? Math.min(1, ms / (a.long || 1)) : 0;
    const push = a && a.act === "attack" ? 16 * Math.sin(u * Math.PI) : a && a.act === "hurt" ? -5 * (1 - u) : 0;
    const drop = a && a.act === "join" ? -Math.abs(Math.cos(u * Math.PI * 1.5)) * 30 * (1 - u) : 0;
    o.x = x; o.y = y;
    this.shade(x, y, 14);
    const tall = one(this.ctx, { kind: "pal", id: o.id, act: a && a.act !== "join" ? a.act : "idle", t: a ? ms : tick * 16.67 + i * 300, blink: (tick + i * 50) % 160 < 6, gone: o.gone, tint: a && a.act === "hurt" && a.age < 4 ? "red3" : null }, x + push, y + drop);
    o.tall = o.tall || Math.min(70, tall);
    o.mid = y - o.tall / 2;
    o.top = y - o.tall;
  }

  ills(f, x, y, tall, tick) {
    if (f.burn) for (let n = 0; n < Math.min(14, 4 + f.burn); n += 1) { const t = (tick + n * 13) % 44; this.rect(x + (((n * 17) % 56) - 28) + Math.sin(t / 5 + n) * 2, y - 6 - (t / 44) * tall, t < 22 ? 4 : 2, t < 22 ? 5 : 3, t < 12 ? "ember4" : t < 26 ? "ember3" : "ember1"); }
    if (f.chill) for (let n = 0; n < Math.min(10, 3 + f.chill); n += 1) { const t = (tick + n * 19) % 70; const a = Math.round(x + ((n * 13) % 60) - 30 + Math.sin(t / 9 + n) * 3); const b = Math.round(y - tall + (t / 70) * tall); this.rect(a - 2, b, 5, 1, "ice3"); this.rect(a, b - 2, 1, 5, "ice3"); this.rect(a, b, 1, 1, "bone4"); }
    if (f.shock && (tick >> 2) % 9 < 3) { let a = x + ((tick * 7) % 50) - 25; let b = y - tall; for (let n = 0; n < 8; n += 1) { const c = a + ((n * 11 + tick) % 13) - 6; for (let k = 0; k < 4; k += 1) this.rect(a + ((c - a) * k) / 4, b + (tall / 9) * (k / 4), 2, 3, "gold4"); a = c; b += tall / 9; } }
    if (f.stun) for (let n = 0; n < 4; n += 1) { const z = tick / 14 + n * 1.57; const a = Math.round(x + Math.cos(z) * 22); const b = Math.round(y - tall - 2 + Math.sin(z) * 5); this.rect(a - 1, b, 3, 1, "gold4"); this.rect(a, b - 1, 1, 3, "gold4"); }
    if (f.thorns) for (let n = 0; n < Math.min(9, f.thorns + 2); n += 1) { const z = Math.PI + (n / 8) * Math.PI; const a = x + Math.cos(z) * 38; const b = y - 4 + Math.sin(z) * 10; for (let k = 0; k < 6; k += 1) this.rect(a + Math.cos(z) * k, b - k, 2, 2, k > 3 ? "leaf4" : "leaf1"); }
  }

  word(t, x, y) { if (t === "z") { this.rect(x, y, 6, 2, "bone4"); this.rect(x + 3, y + 2, 2, 1, "bone4"); this.rect(x + 1, y + 3, 2, 1, "bone4"); this.rect(x, y + 4, 6, 2, "bone4"); } }

  // Damage, in figures you can read across a room.
  number(n) {
    const pop = n.age < 6 ? 1 + (6 - n.age) * 0.14 : 1;
    const k = Math.max(1, Math.round((n.big ? 4 : n.small ? 2 : 3) * pop));
    const key = `${n.text}|${n.k}`;
    this.nums = this.nums || new Map();
    if (!this.nums.has(key)) { const t = new Surface(String(n.text).length * 4 + 3, 9); art.figureText(t, n.text, Math.floor((String(n.text).length * 4 - 1) / 2) + 1, 1, n.k, "ink"); if (this.nums.size > 200) this.nums.clear(); this.nums.set(key, surface(t)); }
    const s = this.nums.get(key);
    const y = n.y - Math.min(20, n.age * 1.1) + Math.max(0, n.age - 24) * 0.4;
    const { ctx } = this;
    ctx.globalAlpha = n.age > n.for - 10 ? Math.max(0, (n.for - n.age) / 10) : 1;
    const x = Math.max(2, Math.min(this.w - s.width * k - 2, Math.round(n.x - (s.width * k) / 2)));
    ctx.drawImage(s, x + (n.big && n.age < 10 ? Math.round(Math.sin(n.age * 1.7) * 2) : 0), Math.round(y), s.width * k, s.height * k);
    ctx.globalAlpha = 1;
  }
}
export { long, grain, bayer };
