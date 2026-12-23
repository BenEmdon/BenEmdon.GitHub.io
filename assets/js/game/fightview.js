/*
  The Long Road to Dawnspire: the picture of a fight.

  One small canvas, a whole number of screen pixels to a cell. It draws
  from `m`, the fight as far as it's been told, and knows no rules.
  You're on the left and they're on the right. On a tall screen they
  stand further back, up the picture, so everybody still fits.
*/

import { Surface, IDX, bayer, grain } from "./pixels.js?v=k3";
import { boom, ULTS, HUES } from "./fx.js?v=k3";
import * as art from "./art.js?v=k3";
import { one, body, place, picture, long, make, LIT, surface, TALL } from "./figures.js?v=k3";
import { CARDS } from "./cards.js?v=k3";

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
  // On a tall screen they may overlap a little.
  return shape < 1.05 ? [b.length === 1 ? Math.min(190, wide * 0.94) : wide * (b.length > 2 ? 0.64 : 0.72), tall + 56] : [10 + wide * 0.94, tall + 26];
}

// Seen from the side: you and yours on the left, them on the right, on two depths of
// ground so that nobody hides anybody. z: how many dots of this picture go into one
// dot of the buttons and bars, since a bigger scene has smaller dots and the same bars.
export const BAR = 32; // an HP bar and its number, in the bars' dots
const DEEP = 20; // how much further back the back row is, in the bars' dots: enough for one row of bars above the other
const back = (n, i) => (n - 1 - i) % 2 === 0; // counted from the gap: the one next to you is always in the back row
// How far apart two neighbours have to be, the nearer one's edge clear of the other's bar and badge.
function apart(p, q, z, badges) {
  const [far, near] = p.far ? [p, q] : [q, p];
  const half = (o) => Math.max(o.l, o.r);
  return Math.max((BAR / 2) * z + half(near) * 0.9, badges ? half(far) * 0.9 + 12 * z : 0, badges ? half(near) + 17 * z : 0, (half(far) + half(near)) * 0.86);
}
function side(list, z, badges) {
  const all = list.map((o, i) => ({ ...o, far: back(list.length, i) }));
  const gaps = all.slice(1).map((o, i) => apart(all[i], o, z, badges));
  const edge = (o) => Math.max(o.l, o.r, (BAR / 2 + 3) * z);
  return { all, gaps, need: all.length ? edge(all[0]) + gaps.reduce((n, v) => n + v, 0) + edge(all[all.length - 1]) : 0, edge };
}
const YOU = 26; // room for you, at the left
const least = (foes, pals, z) => YOU + side(pals.map((o) => body("pal", o.id || o, null, o.more)), z).need + side(bodies(foes), z, true).need + 16;
// Whether this many dots across is enough, before anybody would have to overlap.
export const enough = (w, foes, pals, z) => least(foes, pals, z) <= w - 6;

export function layout(w, h, foes, boss = false, under = 54, pals = [], z = 1) {
  const wide = w / z > 340;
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
      out[i] = [Math.round(x), line - (s.all[i].far && !(boss && dir < 0) ? deep : 0)];
    }
    return out;
  };
  const me = [inset + 13, line];
  const ours = put(mine, inset + YOU + Math.max(0, give), 1);
  const them = put(theirs, w - inset, -1);
  const last = ours[0] ? ours[0][0] + mine.edge(mine.all[0]) : me[0] + 16;
  const first = them[0][0] - theirs.edge(theirs.all[0]);
  const mid = Math.round((last + first) / 2);
  return { wide, line, floor, foes: them, pals: ours, mid, me, hero: ours[0] || me };
}

// The same big figures as the cards, with ink all the way round so they read on anything.
const FIGS = {"x":[2,"#...#",".#.#.","..#..","..#..",".#.#.","#...#"],"0":[0,".###.","#...#","#...#","#...#","#...#","#...#","#...#",".###."],"1":[0,".#.","##.",".#.",".#.",".#.",".#.",".#.","###"],"2":[0,".###.","#...#","....#","...#.","..#..",".#...","#....","#####"],"3":[0,".###.","#...#","....#","..##.","....#","....#","#...#",".###."],"4":[0,"...#.","..##.",".#.#.","#..#.","#####","...#.","...#.","...#."],"5":[0,"#####","#....","#....","####.","....#","....#","#...#",".###."],"6":[0,".###.","#....","#....","####.","#...#","#...#","#...#",".###."],"7":[0,"#####","....#","....#","...#.","...#.","..#..","..#..","..#.."],"8":[0,".###.","#...#","#...#",".###.","#...#","#...#","#...#",".###."],"9":[0,".###.","#...#","#...#","#...#",".####","....#","....#",".###."],"+":[2,"..#..","..#..","#####","..#..","..#.."],"×":[3,"#..#",".##.",".##.","#..#"]};
function figures(text, colour) {
  const list = [...text].map((c) => FIGS[c] || FIGS["0"]);
  const wide = (g) => Math.max(...g.slice(1).map((r) => r.length)) + 1; // bold: each dot is two across
  const c = make(list.reduce((n, g) => n + wide(g) + 1, 1) + 1, 10);
  const x = c.getContext("2d");
  const dots = [];
  let at = 1;
  for (const g of list) { g.slice(1).forEach((r, y) => [...r].forEach((d, i) => { if (d === "#") dots.push([at + i, y + g[0] + 1], [at + i + 1, y + g[0] + 1]); })); at += wide(g) + 1; }
  x.fillStyle = col("ink");
  for (const [a, b] of dots) x.fillRect(a - 1, b - 1, 3, 3);
  x.fillStyle = colour;
  for (const [a, b] of dots) x.fillRect(a, b, 1, 1);
  return c;
}

// The light at each hour, laid over the backdrop. Places under a roof have their own.
const HOUR = { dawn: "rgba(250,176,150,.14)", sunset: "rgba(214,96,84,.2)", dusk: "rgba(214,96,84,.2)", night: "rgba(16,20,72,.44)", deep: "rgba(10,10,48,.56)" };

const OVER = { dawn: "#fbe8ee", sunset: "#ffeedd", dusk: "#ffeedd", night: "#c6cef2", gloom: "#d4d9f4", deep: "#b4bae6" };

// Half the skeletons found a sword. The others found a club.
const drawnAs = (f) => (f.id === "skeleton" && Number(String(f.uid).slice(1)) % 2 ? "skeleton-club" : f.id);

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
    const at = layout(w, h, m.foes, m.boss, m.under, m.pals.filter((o) => !o.gone), m.z);
    m.at = at;
    const sh = m.shake > 0 ? Math.min(6, Math.ceil(m.shake / 3)) : 0;
    const jx = sh ? Math.round(Math.sin(tick * 2.3) * sh) : 0;
    const jy = sh ? Math.round(Math.cos(tick * 1.9) * sh * 0.6) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#1a1532";
    ctx.fillRect(0, 0, w, h);
    ctx.translate(jx, jy);
    place(ctx, m.foes.some((o) => o.id === "landlord") ? "wreck" : m.area, w, h, at.floor, tick * 16.67, m.sky);

    this.air(m, tick, at);
    // Something enormous being gathered takes the daylight with it.
    const gather = m.foes.some((f) => f.charge > 0 && !f.gone);
    const grim = m.foes.some((f) => f.raging && !f.gone);
    m.gloom = (m.gloom || 0) + ((gather ? 0.5 : grim ? 0.2 : 0) - (m.gloom || 0)) * 0.06;
    if (m.gloom > 0.02) { ctx.fillStyle = `rgba(22,14,52,${m.gloom.toFixed(2)})`; ctx.fillRect(-8, -8, w + 16, h + 16); }
    if (m.water > 0) this.tide(m, tick, at);

    // Whoever's further back first.
    const order = m.foes.map((_, i) => i).sort((a, c) => at.foes[Math.min(a, at.foes.length - 1)][1] - at.foes[Math.min(c, at.foes.length - 1)][1]);
    for (const i of order) this.foe(m, m.foes[i], i, at, tick);

    m.pals.filter((o) => !o.gone).forEach((o, i) => { o.at = at.pals[i] || at.pals[0]; });
    m.pals.map((o, i) => [o, i]).sort((p, q) => (p[0].at || at.me)[1] - (q[0].at || at.me)[1]).forEach(([o, i]) => this.pal(o, o.at || at.me, tick, i));
    this.you(m, tick);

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
    this.front(m, tick, at);
    for (const n of m.floats) this.number(n);
    if (m.hurt > 0) { ctx.fillStyle = `rgba(201,52,60,${Math.min(0.5, m.hurt / 30).toFixed(2)})`; const e = Math.round(8 + m.hurt / 2); ctx.fillRect(-8, -8, w + 16, e + 8); ctx.fillRect(-8, h - e, w + 16, e + 8); ctx.fillRect(-8, 0, e + 8, h); ctx.fillRect(w - e, 0, e + 8, h); }
    if (m.white > 0) { ctx.globalAlpha = Math.min(0.75, m.white / 12); ctx.fillStyle = col(m.whiteKey || "bone4"); ctx.fillRect(-8, -8, w + 16, h + 16); ctx.globalAlpha = 1; }
    if (m.dark > 0) { ctx.globalAlpha = Math.min(1, m.dark); ctx.fillStyle = "#120d2b"; ctx.fillRect(-8, -8, w + 16, h + 16); ctx.globalAlpha = 1; }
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
    if (s.weather === "fog") { ctx.fillStyle = "rgba(206,214,230,.3)"; ctx.fillRect(-8, -8, w + 16, h + 16); for (let n = 0; n < 5; n += 1) this.bank(tick * (0.1 + n * 0.05) + n * 90, at.floor - 60 + n * 28, n % 2 ? 0.3 : 0.42); }
  }

  front(m, tick, at) {
    const s = m.sky;
    if (!s) return;
    const { ctx, w, h } = this;
    // Everybody stands in the same light, only not so much of it that you can't read them.
    const on = !s.under && (OVER[s.hour] || (s.weather === "rain" ? "#dce4f2" : null));
    if (on || s.dark) { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = s.dark ? "#b8bce4" : on; ctx.fillRect(-8, -8, w + 16, h + 16); ctx.globalCompositeOperation = "source-over"; }
    if (s.weather === "rain") this.fall(tick + 40, 1, at);
    if (s.weather === "snow") for (let n = 0; n < w / 5; n += 1) { const v = 0.35 + ((n * 7) % 10) / 14; this.rect((((n * 53 + tick * v * 0.4 + Math.sin(tick / 30 + n) * 6) % w) + w) % w, (n * 37 + tick * v) % h, v > 0.8 ? 2 : 1, v > 0.8 ? 2 : 1, "bone4"); }
    if (s.weather === "wind") for (let n = 0; n < w / 9; n += 1) { const v = 3 + ((n * 7) % 10) / 4; this.rect(((n * 61 + tick * v) % (w + 20)) - 10, ((n * 43) % h) + Math.sin(tick / 9 + n) * 3, 3 + (n % 4), 1, m.area === "desert" ? "floor4" : "bone4"); }
    if (s.weather === "fog") { this.bank(tick * 0.3, h - 26, 0.34); this.bank(300 - tick * 0.2, at.floor + 6, 0.2); };
  }

  // Rain, in slanted strokes, and where it lands.
  fall(tick, k, at) {
    const { ctx, w, h } = this;
    ctx.fillStyle = k < 1 ? "rgba(150,186,226,.5)" : "rgba(206,228,246,.8)";
    for (let n = 0; n < (w * k) / 3; n += 1) {
      const v = 6 + ((n * 7) % 10) / 3;
      const y = ((n * 71 + tick * v) % (h + 20)) - 10;
      const x = (((n * 47 - tick * v * 0.25) % w) + w) % w;
      for (let j = 0; j < 3; j += 1) ctx.fillRect(Math.round(x - j * 0.6), Math.round(y - j * 2), 1, 2);
    }
    for (let n = 0; n < (w * k) / 14; n += 1) { const u = (tick + n * 11) % 16; const c = Math.floor((tick + n * 11) / 16) + n * 13; const x = (c * 97) % w; const y = at.floor + ((c * 57) % Math.max(1, h - at.floor)); ctx.fillRect(Math.round(x - u / 4), y, Math.max(1, Math.round(u / 2)), 1); }
  }

  // A bank of fog, in dots.
  bank(x0, y, a) {
    const { ctx, w } = this;
    ctx.fillStyle = `rgba(214,222,236,${a})`;
    for (let x = -8; x < w + 8; x += 2) { const t = 13 + Math.sin((x + x0) / 31) * 8 + Math.sin((x - x0) / 13) * 4; for (let j = -Math.round(t); j < t; j += 2) if ((x / 2 + j / 2) % 2 === 0 || Math.abs(j) < t - 5) ctx.fillRect(x, Math.round(y + j), 2, 2); }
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
    const [bx, wy] = at.foes[Math.min(i, at.foes.length - 1)];
    f.stood = f.stood === undefined ? wy : f.stood + (wy - f.stood) * 0.2;
    const by = Math.round(f.stood);
    if (f.shown === undefined) f.shown = bx;
    f.shown += (bx - f.shown) * 0.2;
    const x0 = f.shown;
    f.x = Math.round(x0);
    f.y = by;
    if (f.gone >= 1) return;
    const a = f.anim;
    const ms = a ? a.age * 16.67 : 0;
    let act = a ? a.act : f.asleep ? "sleep" : f.up ? "up" : f.coat ? (f.coat === "lit" ? "open" : "dark") : "idle";
    let push = 0;
    let lift = f.up ? -16 - Math.sin(tick / 16 + i) * 3 : 0;
    if (a) {
      const u = Math.min(1, ms / (a.long || 1));
      if (act === "wind") push = 5 * u;
      if (act === "attack") {
        const go = (1 - Math.max(0, (u - 0.4) / 0.6)) * (u < 0.12 ? u / 0.12 : 1);
        push = Math.max(-70, (at.hero[0] + 14 - x0) * 0.72) * go; lift -= 5 * Math.sin(Math.min(1, u * 1.4) * Math.PI); // across the gap, at whoever's in front
      }
      if (act === "hurt") push = 6 * (1 - u) + (u < 0.5 && (tick >> 1) % 2 ? 2 : 0);
      if (act === "ult") push = -10 * Math.sin(u * Math.PI);
      if (f.up) lift *= act === "attack" ? 0.3 : 1;
    }
    if (f.stun || f.solid) act = "idle";
    const still = f.stun || f.solid;
    const sway = still || a ? 0 : Math.round(Math.sin(tick / 26 + i * 1.7) * 0.8);
    // With a card up: whoever it can hit has a thin edge, whoever it will hit has a thick one and hops, and the rest step back.
    const will = !f.dying && (m.pick === "all" ? !f.gentle : m.pick === "one" && m.target === f.uid);
    const can = !f.dying && m.pick === "one";
    if (will && !m.calm) lift -= Math.abs(Math.sin(tick / 10)) * 3;
    if (will || can) {
      const n = will ? 2 : 1;
      const o = { kind: "foe", id: drawnAs(f), act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.type, state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone, tint: "bone4", alpha: will ? 1 : 0.75 };
      for (const [dx, dy] of will ? [[n, 0], [-n, 0], [0, n], [0, -n], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[n, 0], [-n, 0], [0, n], [0, -n]]) one(ctx, o, x0 + push + sway + dx, by + lift + dy);
    }
    const tall = one(ctx, { kind: "foe", id: drawnAs(f), act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.type, state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone }, x0 + push + sway, by + lift);
    if (can && !will) one(ctx, { kind: "foe", id: drawnAs(f), act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, blink: (tick + i * 70) % 190 < 6, type: f.type, state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone, tint: "ink", alpha: 0.35 }, x0 + push + sway, by + lift);
    if (a && a.act === "hurt" && a.age < 5) one(ctx, { kind: "foe", id: drawnAs(f), act, t: ms, mad: f.raging, type: f.type, tint: f.tint || "bone4" }, x0 + push + sway, by + lift);
    f.tall = f.tall || body("foe", f.id).tall || tall;
    f.top = by + lift - f.tall;
    f.mid = by + lift - Math.round(f.tall * 0.5);
    if (m.lit && f.type === "dark") for (let n = 0; n < 10; n += 1) { const z = n * 0.63 + tick / 40; this.rect(x0 + Math.cos(z) * 34, f.mid + Math.sin(z) * f.tall * 0.55, 2, 2, n % 2 ? "glow4" : "gold4"); }
    if (f.solid) { ctx.fillStyle = "rgba(170,220,250,.45)"; ctx.fillRect(Math.round(x0 - 30), f.top - 2, 60, f.tall + 4); this.rect(x0 - 30, f.top - 2, 60, 2, "ice4"); this.rect(x0 - 30, f.top - 2, 2, f.tall + 4, "ice4"); this.rect(x0 - 20, f.top + 8, 3, 22, "bone4"); }
    if (f.guard) this.board(x0 - Math.round(body("foe", f.id).l) - 5, by + lift - Math.round(f.tall * 0.72), Math.round(f.tall * 0.62), tick);
    if (!f.gone) this.ills(f, x0, by + lift, f.tall, tick);
    if (f.asleep && tick % 70 < 60) for (let n = 0; n < 2; n += 1) { const u = ((tick + n * 35) % 70) / 70; this.word("z", x0 + 14 + u * 16, f.top + 6 - u * 16); }
    if (f.charge > 0) for (let n = 0; n < 26; n += 1) { const u = ((tick * 1.4 + n * 17) % 64) / 64; const z = n * 2.4 + tick / 90; const r = (1 - u) * 78 + 6; const c = hue(f.type); const s = u > 0.6 ? 3 : 2; this.rect(x0 + Math.cos(z) * r, f.mid + Math.sin(z) * r * 0.8, s, s, c[n % 3 ? 1 : 0]); }
    for (let n = 0; n < (f.eaten || 0) && n < 4; n += 1) { const z = tick / 30 + n * 1.6; this.rect(x0 + Math.cos(z) * 8 - 1, f.mid + Math.sin(z) * 5, 4, 4, "gold4"); this.rect(x0 + Math.cos(z) * 8, f.mid + Math.sin(z) * 5 + 1, 2, 2, "bone4"); }
    if (m.target === f.uid && m.many) { const y = f.top - 10 + ((tick >> 4) % 2); for (let n = 0; n < 6; n += 1) this.rect(x0 - 6 + n, y + n, 13 - n * 2, 1, "ink"); for (let n = 0; n < 4; n += 1) this.rect(x0 - 4 + n, y + 1 + n, 9 - n * 2, 1, "red3"); }
  }

  // The shield it's behind, if it's behind one.
  board(x, y, h, tick) {
    const b = (tick >> 5) % 2; const w = Math.max(7, Math.round(h * 0.42));
    this.rect(x - 1, y + b, w + 2, h, "ink"); this.rect(x, y + 1 + b, w, h - 2, "steel2"); this.rect(x, y + 1 + b, 2, h - 2, "steel3"); this.rect(x + w - 2, y + 1 + b, 2, h - 2, "steel1"); this.rect(x + (w >> 1) - 1, y + (h >> 1) - 1 + b, 3, 3, "steel4");
  }


  // You, at the back of your own side. What lands on you lands here.
  you(m, tick) {
    const { w, h } = this;
    const [x, y] = m.at.me;
    const tall = body("hero", "hero", m.who).tall;
    const a = m.anim;
    const ms = a ? a.age * 16.67 : 0;
    const u = a ? Math.min(1, ms / (a.long || 1)) : 0;
    const push = !a ? 0 : a.act === "hurt" ? -5 * (1 - u) : a.act === "swing" ? 9 * Math.sin(u * Math.PI) : a.act === "cast" || a.act === "guard" ? 3 * Math.sin(u * Math.PI) : 0;
    m.hx = x; m.hy = y; m.tall = tall;
    one(this.ctx, { kind: "hero", id: "hero", who: m.who, gear: m.gear, neck: m.neck, act: a ? a.act : "idle", t: a ? ms : tick * 16.67, blink: tick % 170 < 6, tint: a && a.act === "hurt" && a.age < 4 ? "red3" : null }, x + push, y);
    if (m.lit) for (let n = 0; n < 22; n += 1) { const v = ((tick + n * 9) % 46) / 46; this.rect((n * 47) % w, h - v * 34, v < 0.5 ? 4 : 2, v < 0.5 ? 4 : 2, v < 0.3 ? "glow4" : v < 0.6 ? "ember4" : "ember2"); }
    const me = m.me || {};
    for (const [n, k1, k2, up] of [[me.burn, "ember4", "ember2", 1], [me.chill, "ice4", "ice3", 0], [me.shock, "gold4", "purple4", 1], [me.power, "red4", "red3", 1]]) {
      for (let i = 0; i < Math.min(8, n || 0); i += 1) { const v = ((tick + i * 13) % 52) / 52; this.rect(x - 11 + ((i * 7 + (n || 0) * 3) % 22), up ? y - v * tall : y - tall + v * tall, 2, 3, v < 0.5 ? k1 : k2); }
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
      if (way === "leap" || way === "slam") { push = (a.tx - x) * 0.7 * go; drop = (a.ty - y) * 0.7 * go - (way === "slam" ? 34 : 14) * Math.sin(Math.min(1, u * 2) * Math.PI); }
      if (way === "roll") { push = (a.tx - x) * 0.8 * go; drop = (a.ty - y) * 0.8 * go - Math.abs(Math.sin(u * 14)) * 6; }
      if (way === "swoop") { push = (a.tx - x) * 0.85 * go + Math.sin(u * 9) * 8; drop = (a.ty - y) * 0.85 * go; }
      if (way === "throw") { push = -4 * go; drop = -8 * go; }
    }
    o.x = x; o.y = y;
    const tall = one(this.ctx, { kind: "pal", id: o.id, more: o.more, act: a && a.act !== "join" ? a.act : "idle", t: a ? ms : tick * 16.67 + i * 300, blink: (tick + i * 50) % 160 < 6, gone: o.gone, tint: a && a.act === "hurt" && a.age < 4 ? "red3" : null }, x + push, y + drop);
    o.tall = body("pal", o.id, null, o.more).tall || tall;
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
    const k = Math.max(1, Math.round((n.big ? 3 : n.small ? 1.4 : 2) * (n.k2 || 1) * pop));
    const key = `${n.text}|${n.k}`;
    this.nums = this.nums || new Map();
    if (!this.nums.has(key)) { if (this.nums.size > 200) this.nums.clear(); this.nums.set(key, figures(String(n.text), col(n.k))); }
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
