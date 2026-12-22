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

// A phone held upright with the browser's own bars eating into it.
export const low = (w, h) => w < 340 && h < 215;

// under: how many cells to leave below their feet for a name and a bar.
// Nobody else is drawn. The room belongs to them, and to whoever you've brought.
export function layout(w, h, foes, boss = false, under = 30, pals = 0) {
  const tall = w < 340 || h > w * 0.95;
  const b = bodies(foes);
  const inset = tall ? 0 : Math.max(0, Math.round((w - 520) / 3)); // on a wide screen both sides come in towards the middle
  const left = tall ? 4 : pals ? Math.min(w * 0.45, inset + 22 + pals * 54) : 10; // your side's on the left of a wide one
  const right = w - (tall ? 4 : 10 + (pals ? inset : 0));
  const wide = b.reduce((n, o) => n + o.l + o.r, 0);
  // Side by side if there's room, closer together if there isn't.
  const space = right - left;
  const slack = space - wide;
  const between = b.length > 1 ? Math.min(30, slack / (b.length - 1)) : 0;
  const all = wide + between * (b.length - 1);
  let x = slack > 0 ? left + (space - all) * 0.5 : left;
  if (b.length === 1 && tall) x = Math.max(left, Math.min(right - wide, w * 0.5 - wide / 2));
  if (b.length === 1 && x + wide > right) x = right - wide;
  const most = Math.max(...b.map((o) => o.tall));
  const y = low(w, h) && pals ? Math.min(Math.max(most + 22, Math.round(h * 0.5)), h - under - 58) : tall ? Math.max(Math.min(most + 24, pals ? h - under - 66 : h - under - 4), pals ? Math.round(h * 0.57) : Math.min(Math.round(h * 0.66), h - under - 14)) : h - under - 2;
  const at = b.map((o, i) => { const c = x + o.l; x += o.l + o.r + between; return [Math.round(c), y - (b.length > 1 && i % 2 === 0 ? (tall ? 10 : 7) : 0)]; });
  const gap = b.length > 1 ? Math.min(...at.slice(1).map((p, i) => p[0] - at[i][0])) : 200;
  const floor = Math.round(tall ? Math.min(h * 0.44, y - 34) : Math.min(h * 0.54, y - 30));
  const hero = [Math.round(w / 2), h];
  // Small enough for a column each: some near, some further off, each with its own plate at its feet.
  const own = w / b.length;
  const columns = tall && b.length > 1 && b.every((o) => o.l + o.r <= own - 2);
  if (columns) {
    const deep = b.length > 2 ? [0, 34, 10, 44] : [22, 0];
    at.forEach((p, i) => { p[0] = Math.round(own * (i + 0.5) + (b[i].l - b[i].r) / 2); p[1] = y - deep[i % 4]; });
    return { tall, floor, gap: own, foes: at, back: false, line: y, plates: at.map((_, i) => own * (i + 0.5)), hero, pals: friends(w, h, pals) };
  }
  if (!tall && b.length > 1) at.forEach((p, i) => { p[1] = y - (i % 2 ? 0 : 12); });
  // Three on a narrow screen: the middle one stands further back.
  // so its feet come down behind the other two's heads, if there's sky enough.
  const back = tall && b.length > 2;
  if (back) {
    const far = (i) => i > 0 && i < b.length - 1;
    const head = Math.max(...b.map((o, i) => (far(i) ? 0 : o.tall)));
    b.forEach((o, i) => {
      if (far(i)) at[i] = [Math.round((w * (i + 0.5)) / b.length), Math.max(floor + 8, Math.min(y - 34, Math.max(o.tall + 21, y - head + 6)))];
      else at[i] = [Math.round(i ? Math.min(w - 2 - o.r, Math.max(w * 0.5 + o.l, w - 2 - o.r)) : Math.max(2 + o.l, Math.min(w * 0.5 - o.r, 2 + o.l))), y];
    });
  }
  const plates = tall && b.length > 1 ? at.map((_, i) => ((i + 0.5) * w) / b.length) : null;
  if (tall) return { tall, floor, gap, foes: at, back, line: y, plates, hero, pals: friends(w, h, pals) };
  return { tall, floor, gap, foes: at, hero, pals: Array.from({ length: Math.max(1, pals) }, (_, i) => [Math.round(inset + 36 + (pals - 1 - i) * 52), h - 18 - (i % 2) * 8]) };
}

// Your side: in front of you, a row across the bottom, whoever takes the first hit on the left.
const friends = (w, h, n) => { const s = Math.min(62, (w - 8) / Math.max(1, n)); return Array.from({ length: Math.max(1, n) }, (_, i) => [Math.round(w / 2 + (i - (n - 1) / 2) * s), h - 18 - (n > 1 && i % 2 ? 6 : 0)]); };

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
    const at = layout(w, h, m.foes, m.boss, m.under, m.pals.filter((o) => !o.gone).length);
    m.at = at;
    const sh = m.shake > 0 ? Math.min(6, Math.ceil(m.shake / 3)) : 0;
    const jx = sh ? Math.round(Math.sin(tick * 2.3) * sh) : 0;
    const jy = sh ? Math.round(Math.cos(tick * 1.9) * sh * 0.6) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#1a1532";
    ctx.fillRect(0, 0, w, h);
    ctx.translate(jx, jy);
    place(ctx, m.area, w, h, at.floor, tick * 16.67);

    // Something enormous being gathered takes the daylight with it.
    const gather = m.foes.some((f) => f.charge > 0 && !f.gone);
    const grim = m.foes.some((f) => f.raging && !f.gone);
    m.gloom = (m.gloom || 0) + ((gather ? 0.5 : grim ? 0.2 : 0) - (m.gloom || 0)) * 0.06;
    if (m.gloom > 0.02) { ctx.fillStyle = `rgba(22,14,52,${m.gloom.toFixed(2)})`; ctx.fillRect(-8, -8, w + 16, h + 16); }
    if (m.water > 0) this.tide(m, tick, at);

    const far = (i) => at.back && i > 0 && i < m.foes.length - 1;
    m.foes.forEach((f, i) => { if (far(i)) this.foe(m, f, i, at, tick); });
    m.foes.forEach((f, i) => { if (!far(i)) this.foe(m, f, i, at, tick); });
    (m.traps || []).slice(0, 6).forEach((id, i) => { const c = picture(`mini:${(CARDS[id] && CARDS[id].icon) || "snare"}`); const x = 8 + i * 15; const y = h - 6 - c.height - ((tick >> 5) + i) % 2; ctx.drawImage(c, x, y); });
    m.pals.filter((o) => !o.gone).forEach((o, i) => { o.at = at.pals[i] || at.pals[0]; });
    m.pals.forEach((o, i) => this.pal(o, o.at || at.pals[0], tick, i));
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
    let act = a ? a.act : f.asleep ? "sleep" : f.up ? "up" : f.coat ? "open" : "idle";
    let push = 0;
    let lift = f.up ? -16 - Math.sin(tick / 16 + i) * 3 : 0;
    if (a) {
      const u = Math.min(1, ms / (a.long || 1));
      if (act === "wind") push = 5 * u;
      if (act === "attack") {
        const go = (1 - Math.max(0, (u - 0.4) / 0.6)) * (u < 0.12 ? u / 0.12 : 1);
        push = Math.max(-14, Math.min(14, (at.hero[0] - x0) / 5)) * go; lift += (at.tall ? 20 : 14) * go; // out of the picture, at you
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
    if (will && !m.calm) lift += Math.abs(Math.sin(tick / 10)) * 3;
    const w0 = f.tall ? Math.max(12, Math.min(46, f.tall * 0.3)) : 26;
    this.shade(x0, by, f.boss ? 46 : w0);
    if (will || can) {
      const n = will ? 2 : 1;
      const o = { kind: "foe", id: f.id, act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.types && f.types[0], state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone, tint: "bone4", alpha: will ? 1 : 0.75 };
      for (const [dx, dy] of will ? [[n, 0], [-n, 0], [0, n], [0, -n], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[n, 0], [-n, 0], [0, n], [0, -n]]) one(ctx, o, x0 + push + sway + dx, by + lift + dy);
    }
    const tall = one(ctx, { kind: "foe", id: f.id, act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, mad: f.raging, charging: f.charge > 0, blink: (tick + i * 70) % 190 < 6, type: f.types && f.types[0], state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone }, x0 + push + sway, by + lift);
    if (can && !will) one(ctx, { kind: "foe", id: f.id, act, t: a ? ms : still ? 0 : tick * 16.67 + i * 400, blink: (tick + i * 70) % 190 < 6, type: f.types && f.types[0], state: { guard: f.guard, lit: f.lit, indoors: f.indoors, coat: f.coat }, gone: f.gone, tint: "ink", alpha: 0.35 }, x0 + push + sway, by + lift);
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

  // You're the one looking, so there's nobody to draw. What lands on you
  // lands on the bottom of the picture, in the middle.
  you(m, tick) {
    const { w, h } = this;
    m.hx = Math.round(w / 2);
    m.hy = h;
    m.tall = 56;
    if (m.lit) for (let n = 0; n < 22; n += 1) { const v = ((tick + n * 9) % 46) / 46; this.rect((n * 47) % w, h - v * 34, v < 0.5 ? 4 : 2, v < 0.5 ? 4 : 2, v < 0.3 ? "glow4" : v < 0.6 ? "ember4" : "ember2"); }
    if (m.block) { // a low wall of light between you and them
      const n = 8 + Math.min(12, m.block / 2);
      for (let x = 0; x < w; x += 1) { const y = h - n * (1 - ((x / w) * 2 - 1) ** 2 * 0.55); for (let k = 0; k < 3; k += 1) if ((x + k + (tick >> 3)) % (k ? 4 : 9)) this.rect(x, y + k * 2, 1, k ? 1 : 2, k ? "ice3" : "ice4"); }
    }
    const me = m.me || {};
    for (const [n, a, b, up] of [[me.burn, "ember4", "ember2", 1], [me.chill, "ice4", "ice3", 0], [me.shock, "gold4", "purple4", 1], [me.power, "red4", "red3", 1]]) {
      for (let i = 0; i < Math.min(14, (n || 0) * 2); i += 1) { const v = ((tick + i * 13) % 52) / 52; this.rect((i * 61 + (n || 0) * 7) % w, up ? h - v * 26 : h - 26 + v * 26, 2, 3, v < 0.5 ? a : b); }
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
