/*
  Lamplight Below: drawing a frame.

  Two pictures: a place seen from above, and a meeting with a shade. Both
  are painted as palette indices into one small buffer, with a second
  buffer of light laid over it, and then resolved to colour a cell at a
  time. Light only ever has three strengths. The seams between them are
  ordered dither, like the portrait on the home page.
*/

import { Surface, IDX, BAYER, bayer, tables, grain } from "./pixels.js?v=g2";
import * as art from "./art.js?v=g2";
import { T, RW, RH, IX, IY, FLOORS, SITES, floorTile } from "./world.js?v=g2";
import { PW, PH, LAMP_CELLS, CHIME_CELLS } from "./puzzles.js?v=g2";

const towers = [art.makeTower(false), art.makeTower(true)];
const BOB = [0, 1, 0, 1];

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.size(192, 144);
    this.tableKey = "";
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
    this.tableKey = "";
  }

  light(x, y, r, strength = 1) {
    const { w, h } = this.buf;
    const x0 = Math.max(0, Math.floor(x - r));
    const x1 = Math.min(w - 1, Math.ceil(x + r));
    const y0 = Math.max(0, Math.floor(y - r));
    const y1 = Math.min(h - 1, Math.ceil(y + r));
    for (let py = y0; py <= y1; py += 1) {
      for (let px = x0; px <= x1; px += 1) {
        const d = Math.hypot(px - x, (py - y) * 1.12) / r;
        if (d >= 1) continue;
        const v = (1 - d) * 3.4 * strength;
        const at = py * w + px;
        if (v > this.lum[at]) this.lum[at] = v;
      }
    }
  }

  // g: { night, cloak, place, meeting, fade, blend }
  present(g) {
    const below = g.place.kind === "temple";
    const ramp = below ? FLOORS[g.place.floor].id : "roots";
    const name = `${ramp}|${g.cloak}|${g.night}|${below}`;
    if (name !== this.tableKey) {
      this.tableKey = name;
      this.sets = tables({ ramp, cloak: g.cloak, night: g.night, below });
      this.other = below ? null : tables({ ramp, cloak: g.cloak, night: !g.night, below });
    }
    const [dark, dim, lit] = this.sets;
    const { w, h, px } = this.buf;
    const { lum, out } = this;
    const flat = !below && !g.night;
    const fade = g.fade || 0;
    const blend = this.other && g.blend > 0 ? g.blend : 0;
    const [oDark, oDim, oLit] = this.other || this.sets;
    const black = dark[IDX.B];
    for (let y = 0; y < h; y += 1) {
      const row = (y & 3) << 2;
      for (let x = 0; x < w; x += 1) {
        const at = y * w + x;
        const b = BAYER[row | (x & 3)];
        if (b < fade) { out[at] = black; continue; }
        const v = lum[at] + b / 16;
        // While the sky changes over, some cells still have the old one.
        if (b < blend) out[at] = (!flat ? oLit : v >= 2 ? oLit : v >= 1 ? oDim : oDark)[px[at]];
        else out[at] = (flat ? lit : v >= 2 ? lit : v >= 1 ? dim : dark)[px[at]];
      }
    }
    this.ctx.putImageData(this.img, 0, 0);
  }

  /* ---------- a place ---------- */

  drawPlace(g) {
    const { buf, lum } = this;
    const { place, hero, tick } = g;
    const cx = Math.round(g.cam.x) + (g.shake ? ((g.tick >> 1) % 2 ? 1 : -1) * Math.ceil(g.shake / 6) : 0);
    const cy = Math.round(g.cam.y);
    lum.fill(place.kind === "temple" ? (g.room && (g.room.puzzle || g.room.done) ? 1 : 0.2) : 0);
    // The ground, a row at a time.
    const gr = place.ground;
    buf.px.fill(place.kind === "over" ? IDX.f : IDX.B);
    for (let y = 0; y < buf.h; y += 1) {
      const sy = y + cy;
      if (sy < 0 || sy >= gr.h) continue;
      const x0 = Math.max(0, -cx);
      const x1 = Math.min(buf.w, gr.w - cx);
      if (x1 > x0) buf.px.set(gr.px.subarray(sy * gr.w + cx + x0, sy * gr.w + cx + x1), y * buf.w + x0);
    }
    const list = [];
    const add = (sprite, x, base, lift = 0, flip = false, order = 0) => {
      const sx = Math.round(x - cx);
      const sy = Math.round(base - sprite.h - lift - cy);
      if (sx > buf.w || sy > buf.h || sx + sprite.w < 0 || sy + sprite.h < 0) return;
      list.push({ y: base + order, sprite, sx, sy, flip });
    };
    if (place.kind === "over") this.over(g, cx, cy, add);
    else this.temple(g, cx, cy, add);

    // The traveller.
    if (!hero.hidden) {
      const frames = art.hero[hero.dir === "left" || hero.dir === "right" ? "side" : hero.dir];
      const step = hero.moving ? Math.floor(hero.stride / 7) % 4 : 0;
      const flip = hero.dir === "left";
      const up = hero.hop ? Math.round(Math.sin((hero.hop / hero.hopFor) * Math.PI) * 12) : 0;
      add(frames[hero.moving ? step : hero.dir === "left" || hero.dir === "right" ? 0 : 0], hero.x - 8, hero.y + 3, up + (hero.moving ? BOB[step] : 0), flip, 0.1);
      const lx = hero.dir === "left" ? -11 : hero.dir === "right" ? 6 : hero.dir === "up" ? 5 : -10;
      const flame = art.lantern[(tick >> 3) % 2];
      if (g.lampOn) add(flame, hero.x + lx, hero.y + 2, up + 1 + (hero.moving ? BOB[(step + 1) % 4] : 0), false, hero.dir === "up" ? -0.2 : 0.2);
    }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) buf.blit(o.sprite, o.sx, o.sy, o.flip);
    this.afterHero(g, cx, cy);
    for (const p of g.sparks) {
      const x = Math.round(p.x - cx);
      const y = Math.round(p.y - cy);
      buf.set(x, y, p.k);
      if (p.big) { buf.set(x + 1, y, p.k); buf.set(x, y + 1, p.k); buf.set(x + 1, y + 1, p.k); }
    }

    // Light.
    if (place.kind === "temple" || g.night) {
      const oil = g.run ? g.run.oil / g.run.maxOil : 1;
      const breath = (tick >> 4) % 3;
      if (g.lampOn && !hero.hidden) this.light(hero.x - cx, hero.y - 6 - cy, 50 + 30 * oil + breath * 2, 1.05);
    }
  }

  // Tall grass closes over a traveller's boots.
  afterHero(g, cx, cy) {
    if (g.place.kind !== "over" || g.hero.hop) return;
    const tx = Math.floor(g.hero.x / T);
    const ty = Math.floor((g.hero.y - 1) / T);
    const row = g.place.t[ty];
    if (!row || row[tx] !== "t") return;
    const s = art.tallGrass;
    const x0 = Math.round(g.hero.x - 8 - cx);
    const y0 = Math.round(g.hero.y - 5 - cy);
    for (let y = 0; y < 8; y += 1) for (let x = 0; x < 16; x += 1) {
      const c = s.get(x, y + 4);
      if (c) this.buf.set(x0 + x, y0 + y, c);
    }
  }

  over(g, cx, cy, add) {
    const { place, tick, night } = g;
    const { buf } = this;
    // The way down, cut into the ridge.
    this.gateway(19 * T - cx, 8 * T - cy, g.over.open);
    for (const o of place.things) {
      const b = o.y;
      switch (o.type) {
        case "tree": add(art.trees[o.kind], o.x, b); break;
        case "oak": add(art.oak, o.x, b); break;
        case "cottage":
          add(art.cottage, o.x - 4, b);
          if (night) { this.light(o.x + 13 - cx, b - 20 - cy, 22); this.light(o.x + 52 - cx, b - 20 - cy, 22); }
          break;
        case "tower":
          add(towers[g.over.lit ? 1 : 0], o.x, b);
          if (g.over.lit) this.light(o.x + 21 - cx, b - 74 - cy, 70 + ((tick >> 4) % 3) * 2, 1.2);
          break;
        case "keeper": add(art.keeper, o.x, b, (tick >> 5) % 8 === 0 ? 1 : 0); break;
        case "painter": add(art.painter, o.x, b, (tick >> 4) % 11 === 0 ? 1 : 0, true); break;
        case "standing": {
          add(art.statue, o.x, b);
          break;
        }
        case "sealbowl": {
          const on = g.over.solved > o.i;
          add(on ? art.brazier.on[(tick >> 3) % 2] : art.brazier.off, o.x, b);
          if (on) this.light(o.x + 8 - cx, b - 12 - cy, 34);
          break;
        }
        default: add(art[o.type], o.x, b);
      }
    }
    for (const s of SITES) {
      const st = g.over.sites[s.id];
      this.puzzle(g, st.puzzle, s.ox, s.oy, add, cx, cy, true);
      add(art.bell, s.ox * T + 1, (s.oy + 1) * T - 1);
      add(art.chest[st.open ? 1 : 0], (s.ox + PW - 1) * T, (s.oy + 1) * T - 1);
      if (!st.puzzle.solved) this.bars(add, (s.ox + PW - 1) * T, (s.oy + 1) * T);
    }
    // Company, after dark.
    if (night) {
      for (let i = 0; i < 26; i += 1) {
        const px = 40 + grain(i, 1, 61) * 560 + Math.sin(tick / 90 + i * 2.1) * 14;
        const py = 150 + grain(i, 2, 61) * 330 + Math.cos(tick / 70 + i * 1.7) * 10;
        if ((tick + i * 37) % 190 < 110) {
          const x = Math.round(px - cx);
          const y = Math.round(py - cy);
          if (x < 0 || y < 0 || x >= buf.w || y >= buf.h) continue;
          g.sparks.push({ x: px, y: py, k: "P", life: 1, still: true });
          this.light(x, y, 8, 0.8);
        }
      }
    }
  }

  gateway(x, y, open) {
    const b = this.buf;
    b.rect(x - 4, y - 2, 40, 34, "x");
    b.rect(x - 3, y - 1, 38, 4, "u");
    b.rect(x - 3, y + 3, 38, 1, "w");
    b.rect(x - 3, y + 4, 6, 28, "v");
    b.rect(x + 29, y + 4, 6, 28, "v");
    b.rect(x - 3, y + 4, 1, 28, "u");
    b.rect(x + 29, y + 4, 1, 28, "u");
    b.oval(x + 15.5, y + 1, 3, 3, "k");
    b.oval(x + 15.5, y + 1, 1, 1, "J");
    if (open) {
      b.rect(x + 3, y + 5, 26, 27, "B");
      for (let i = 0; i < 5; i += 1) b.rect(x + 4 + i, y + 27 - i * 4, 24 - i * 2, 2, i < 2 ? "w" : "x");
    } else {
      b.rect(x + 3, y + 5, 26, 27, "g");
      for (let i = 0; i < 26; i += 1) if (i % 5 === 4) b.rect(x + 3 + i, y + 5, 1, 27, "h");
      b.rect(x + 3, y + 10, 26, 2, "x");
      b.rect(x + 3, y + 23, 26, 2, "x");
      b.rect(x + 15, y + 5, 2, 27, "N");
      b.rect(x + 11, y + 16, 3, 3, "k");
      b.rect(x + 18, y + 16, 3, 3, "k");
    }
  }

  bars(add, x, base) {
    if (!this.barArt) {
      const s = new Surface(16, 17);
      for (const i of [1, 5, 10, 14]) { s.rect(i, 0, 1, 16, "w"); s.set(i, 0, "u"); s.rect(i + 1, 1, 1, 15, "N"); }
      s.rect(0, 4, 16, 1, "v"); s.rect(0, 12, 16, 1, "v");
      this.barArt = s;
    }
    add(this.barArt, x, base, 0, false, 0.3);
  }

  temple(g, cx, cy, add) {
    const { place, tick } = g;
    const { buf } = this;
    for (const r of place.rooms) {
      const ox = r.cx * RW;
      const oy = r.cy * RH;
      const sx = ox * T - cx;
      const sy = oy * T - cy;
      if (sx > buf.w || sy > buf.h || sx + RW * T < 0 || sy + RH * T < 0) continue;
      const ix = ox + IX;
      const iy = oy + IY;
      // Wall lamps: dark until the room is settled.
      for (const lx of [3, 9]) {
        const wx = (ox + lx) * T + 5 - cx;
        const wy = (oy + 1) * T + 2 - cy;
        buf.rect(wx, wy + 5, 6, 2, "K");
        buf.rect(wx + 1, wy + 7, 4, 2, "h");
        if (r.done) {
          const f = (tick >> 3) % 2;
          buf.oval(wx + 2.5, wy + 2, 1.6, 2.6 + f * 0.4, "O");
          buf.oval(wx + 2.5, wy + 3, 0.7, 1.4, "E");
          this.light(wx + 3, wy + 10, 58 + f * 2, 1.05);
        } else buf.rect(wx + 1, wy + 4, 4, 1, "N");
      }
      for (const [px, py] of r.pillars) add(art.pillar, (ix + px) * T, (iy + py + 1) * T);
      this.doors(g, r, cx, cy, add);
      if (r.puzzle) {
        this.puzzle(g, r.puzzle, ix, iy, add, cx, cy, false);
        add(art.bell, ix * T + 1, (iy + 1) * T - 1);
        add(art.chest[r.open ? 1 : 0], (ix + PW - 1) * T, (iy + 1) * T - 1);
        if (!r.puzzle.solved) this.bars(add, (ix + PW - 1) * T, (iy + 1) * T);
      }
      if (r.nook) {
        const whole = r.nook === "step"; // the gap runs right round
        for (const [px, py] of [[9, 0], [9, 2], [10, 2], ...(whole ? [[9, 1]] : [])]) this.gap((ix + px) * T - cx, (iy + py) * T - cy, !(whole && px === 9 && py > 0));
        if (whole && r.nookClear) {
          const x = (ix + 9) * T - cx - 2;
          const y = (iy + 1) * T - cy + 4;
          buf.rect(x, y, 20, 8, "i"); buf.rect(x, y, 20, 1, "j"); buf.rect(x, y + 4, 20, 1, "g"); buf.rect(x, y + 7, 20, 1, "h");
        }
        add(art.chest[r.nookOpen ? 1 : 0], (ix + 10) * T, (iy + 1) * T - 1);
        if (r.nook === "heave" && !r.nookClear) add(art.rubble, (ix + 9) * T, (iy + 2) * T - 1);
        if (r.nook === "toss") {
          if (!r.nookClear) this.bars(add, (ix + 9) * T, (iy + 2) * T);
          add(r.nookClear ? art.brazier.on[(tick >> 3) % 2] : art.brazier.off, (ix + 10) * T, (iy + 3) * T - 1);
          if (r.nookClear) this.light((ix + 10) * T + 8 - cx, (iy + 2) * T + 4 - cy, 34);
        }
      }
      if (r.shade && !r.done && r.mite) {
        const m = r.mite;
        const big = r.type === "boss";
        const f = art.mite[(tick >> 4) % 2];
        if (big && !r.metArt) r.metArt = art.shade(r.shade);
        if (big) add(r.metArt, m.x - 44, m.y + 8, (tick >> 5) % 2);
        else add(f, m.x - 8, m.y + 4, m.asleep ? 0 : (tick >> 4) % 2);
        if (m.asleep) add(art.marks.zzz, m.x + 6, m.y - 14 - ((tick >> 4) % 3), 0, false, 40);
      }
      if (r.type === "hearth") {
        add(art.bedroll, (ix + 3) * T, (iy + 4) * T);
        this.light((ix + 3) * T + 8 - cx, (iy + 3) * T + 8 - cy, 62 + ((tick >> 3) % 2) * 2, 1.1);
        add(art.peddler, (ix + 7) * T, (iy + 4) * T, (tick >> 5) % 6 === 0 ? 1 : 0);
        this.light((ix + 7) * T + 8 - cx, (iy + 3) * T + 2 - cy, 34);
      }
      if (r.type === "event") add(r.eventArt === "well" ? art.well : art.statue, (ix + 5) * T, (iy + 4) * T);
      if (r.type === "boss" && r.done) {
        const x = (ix + 5) * T - 4 - cx;
        const y = (iy + 3) * T - cy;
        buf.rect(x, y, 24, 22, "1");
        for (let i = 0; i < 5; i += 1) buf.rect(x + 1 + i, y + 1 + i * 4, 22 - i * 2, 3, ["6", "5", "4", "3", "2"][i]);
      }
    }
  }

  gap(x, y, lip = true) {
    const b = this.buf;
    b.rect(x, y, T, T, "B");
    if (lip) { b.rect(x, y, T, 2, "2"); b.rect(x, y + 2, T, 3, "1"); }
    for (let i = 0; i < T; i += 1) if (bayer(i, 5) < 8) b.set(x + i, y + 5, "1");
  }

  doors(g, r, cx, cy, add) {
    const ox = r.cx * RW;
    const oy = r.cy * RH;
    const shut = r.shut || 0;
    const boss = g.place.rooms[g.place.boss];
    for (const way of Object.keys(r.doors)) {
      const locked = !g.place.unlocked && (r === boss || r.doors[way] === boss.id);
      if (!shut && !locked) continue;
      const [tx, ty] = { n: [6, 1], s: [6, RH - 1], w: [0, 6], e: [RW - 1, 6] }[way];
      const x = (ox + tx) * T;
      const y = (oy + ty) * T;
      const rise = shut ? Math.min(16, shut * 2) : 16;
      const s = this.shutter(locked && !shut);
      if (rise >= 16) add(s, x, y + T, 0, false, -8);
      else this.buf.blit(s, x - cx, y - cy);
    }
  }

  shutter(locked) {
    const name = locked ? "lockArt" : "shutArt";
    if (!this[name]) {
      const s = new Surface(16, 16, "2");
      s.rect(1, 1, 14, 14, "4");
      s.rect(1, 1, 14, 1, "6");
      s.rect(1, 1, 1, 14, "5");
      s.rect(3, 3, 10, 10, "3");
      if (locked) {
        s.rect(4, 5, 8, 7, "k"); s.rect(4, 11, 8, 1, "J"); s.rect(5, 2, 1, 3, "k"); s.rect(10, 2, 1, 3, "k"); s.rect(5, 2, 6, 1, "k");
        s.rect(7, 7, 2, 3, "N");
      } else {
        for (const i of [4, 7, 10]) { s.rect(i, 2, 2, 12, "5"); s.rect(i + 1, 2, 1, 12, "2"); }
      }
      this[name] = s;
    }
    return this[name];
  }

  // A puzzle, wherever it is laid out.
  puzzle(g, p, ix, iy, add, cx, cy, outside) {
    const { buf } = this;
    const { tick } = g;
    const x0 = ix * T - cx;
    const y0 = iy * T - cy;
    if (x0 > buf.w || y0 > buf.h || x0 + PW * T < 0 || y0 + PH * T < 0) return;
    const each = (fn) => { for (let y = 0; y < PH; y += 1) for (let x = 0; x < PW; x += 1) fn(x, y, x0 + x * T, y0 + y * T); };
    if (p.kind === "blocks") {
      for (const c of p.made.plates) buf.blit(art.plate[p.blocks.includes(c) ? 1 : 0], x0 + (c % PW) * T, y0 + Math.floor(c / PW) * T);
      for (const c of p.made.walls) add(art.pillar, (ix + (c % PW)) * T, (iy + Math.floor(c / PW) + 1) * T);
      p.blocks.forEach((c, i) => {
        const slideNow = g.pushing && g.pushing.puzzle === p && g.pushing.i === i ? g.pushing : null;
        const bx = (ix + (c % PW)) * T - (slideNow ? slideNow.dx * slideNow.left : 0);
        const by = (iy + Math.floor(c / PW) + 1) * T - (slideNow ? slideNow.dy * slideNow.left : 0);
        add(art.block, bx, by, 0, false, -6);
        if (p.solved) this.light(bx + 8 - cx, by - 8 - cy, 30);
      });
    }
    if (p.kind === "ice") {
      each((x, y, sx, sy) => {
        const f = p.floor(x, y);
        if (f !== "ice" && f !== "wall") return;
        for (let j = 0; j < T; j += 1) for (let i = 0; i < T; i += 1) {
          const gx = x * T + i;
          const gy = y * T + j;
          const v = (gx + gy * 2) % 46;
          buf.set(sx + i, sy + j, v < 3 ? "l" : v < 5 || v === 11 ? "t" : grain(gx >> 2, gy >> 2, 71) > 0.8 ? "t" : "s");
        }
        const rim = (dx, dy) => { const q = p.floor(x + dx, y + dy); return q !== "ice" && q !== "wall"; };
        if (rim(0, -1)) buf.rect(sx, sy, T, 1, "r");
        if (rim(-1, 0)) buf.rect(sx, sy, 1, T, "r");
        if (rim(0, 1)) buf.rect(sx, sy + 15, T, 1, "r");
        if (rim(1, 0)) buf.rect(sx + 15, sy, 1, T, "r");
        if (f === "wall") add(art.rock, (ix + x) * T, (iy + y + 1) * T - 1);
      });
      const c = p.made.goal;
      buf.blit(art.plate[p.solved ? 1 : 0], x0 + (c % PW) * T, y0 + Math.floor(c / PW) * T);
    }
    if (p.kind === "lamps") {
      LAMP_CELLS.forEach(([x, y], i) => {
        const on = p.lit[i];
        add(on ? art.brazier.on[((tick >> 3) + i) % 2] : art.brazier.off, (ix + x) * T, (iy + y + 1) * T - 1);
        if (on) this.light(x0 + x * T + 8, y0 + y * T + 4, 30);
      });
    }
    if (p.kind === "beam") {
      const m = p.made;
      add(art.emitter, (ix + m.from[0]) * T, (iy + m.from[1] + 1) * T);
      add(art.crystal[p.solved ? 1 : 0], (ix + (m.goal % PW)) * T, (iy + Math.floor(m.goal / PW) + 1) * T);
      if (p.solved) this.light(x0 + (m.goal % PW) * T + 8, y0 + Math.floor(m.goal / PW) * T + 6, 40, 1.2);
      for (const q of m.mirrors) add(art.mirror[q.way], (ix + (q.at % PW)) * T, (iy + Math.floor(q.at / PW) + 1) * T);
      g.beams.push(() => this.beam(p, x0, y0, tick));
    }
    if (p.kind === "walk") {
      each((x, y, sx, sy) => {
        const f = p.floor(x, y);
        if (f === "gap") this.gap(sx, sy, p.floor(x, y - 1) !== "gap");
        if (f === "stone" || f === "warm") {
          if (outside) { buf.rect(sx, sy, T, T, "v"); buf.rect(sx, sy, T, 1, "u"); buf.rect(sx, sy, 1, T, "u"); buf.rect(sx, sy + 15, T, 1, "x"); }
          else floorTile(buf, sx, sy, x, y, g.place.floor);
          const k = f === "warm" ? "O" : outside ? "w" : "2";
          buf.rect(sx + 4, sy + 4, 8, 1, k); buf.rect(sx + 4, sy + 11, 8, 1, k); buf.rect(sx + 4, sy + 4, 1, 8, k); buf.rect(sx + 11, sy + 4, 1, 8, k);
          if (f === "warm") { buf.rect(sx + 6, sy + 6, 4, 4, "P"); this.light(sx + 8, sy + 8, 20); }
        }
      });
    }
    if (p.kind === "chimes") {
      CHIME_CELLS.forEach(([x, y], i) => {
        const on = g.ringing && g.ringing.p === p && g.ringing.i === i;
        add(art.chimes[i][on || p.solved ? 1 : 0], (ix + x) * T, (iy + y + 1) * T);
        if (on || p.solved) this.light(x0 + x * T + 8, y0 + y * T + 6, on ? 44 : 26);
      });
      add(art.statue, (ix + 5) * T, (iy + 5) * T);
    }
  }

  beam(p, x0, y0, tick) {
    const { buf } = this;
    const [fx, fy] = p.made.from;
    const k = ["R", "E", "R", "S"];
    const seg = (ax, ay, bx, by) => {
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      const dx = Math.sign(bx - ax);
      const dy = Math.sign(by - ay);
      for (let i = 0; i <= n; i += 1) {
        const x = ax + dx * i;
        const y = ay + dy * i;
        buf.set(x, y, "E");
        const c = k[(i + 400 - (tick >> 1)) % 4];
        buf.set(x + dy, y + dx, c);
        if ((i + (tick >> 2)) % 9 === 0) buf.set(x - dy * 2, y - dx * 2, "R");
        if (i % 6 === 0) this.light(x, y, 13, 0.9);
      }
    };
    let ax = x0 + fx * T + 10;
    let ay = y0 + fy * T + 7;
    for (const [x, y, dx, dy, what] of p.beam.cells) {
      const mx = x0 + x * T + 8;
      const my = y0 + y * T + 7;
      if (what === "turn") { seg(ax, ay, mx, my); ax = mx; ay = my; }
      if (what === "goal") seg(ax, ay, mx, my);
      if (what === "end") seg(ax, ay, mx - dx * 9, my - dy * 9);
    }
  }

  /* ---------- a meeting ---------- */

  drawMeeting(g) {
    const { buf, lum } = this;
    const { tick } = g;
    const m = g.meet;
    const { w, h } = buf;
    const floor = Math.round((h - 16) * 0.66); // the wish is written across the foot of it
    const shake = m.shake ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(m.shake / 5) : 0;
    lum.fill(0);
    // Back wall and floor, in the floor's own stone.
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        let c;
        if (y < floor) {
          const row = Math.floor(y / 9);
          const bx = x + (row % 2) * 9;
          c = y % 9 === 8 || bx % 18 === 0 ? "1" : y % 9 === 0 ? "3" : "2";
        } else if (y < floor + 2) c = "5";
        else {
          // Slabs running back to the wall.
          const depth = (y - floor) / (h - floor);
          const back = 5.2 / (depth + 0.42);
          const along = back - Math.floor(back);
          const side = ((x - w / 2) * back) / 30 + 0.5;
          const across = side - Math.floor(side);
          c = across < 0.045 * back * 0.5 || along > 0.9 ? "2" : along > 0.78 ? "4" : grain(Math.floor(side), Math.floor(back), 81) > 0.7 ? "4" : "3";
        }
        buf.px[y * w + x] = IDX[c];
      }
    }
    // Columns either side, for the size of the place.
    for (const px of [Math.round(w * 0.1), Math.round(w * 0.9) - 12]) {
      buf.rect(px, 0, 12, floor + 4, "3"); buf.rect(px, 0, 3, floor + 4, "5"); buf.rect(px + 9, 0, 3, floor + 4, "1");
      buf.rect(px - 2, floor, 16, 5, "4"); buf.rect(px - 2, floor, 16, 1, "6");
    }
    const sprite = art.shade(m.id);
    const hover = m.gone ? 0 : Math.round(Math.sin(tick / 26) * 2);
    const sx = Math.round(w / 2 - 44) + shake + (m.lunge ? Math.round(Math.sin((m.lunge / 14) * Math.PI) * 3) : 0);
    const sy = floor - 72 + hover + (m.lunge ? Math.round(Math.sin((m.lunge / 14) * Math.PI) * 9) : 0);
    // Its shadow, and the light creeping up inside it.
    for (let x = -34; x <= 34; x += 1) for (let y = -4; y <= 4; y += 1) {
      if ((x / 34) ** 2 + (y / 4) ** 2 < 1 && bayer(x + 64, y + 8) < 11 && !m.gone) buf.set(Math.round(w / 2) + x, floor + 9 + y, "1");
    }
    const swap = { [IDX.V]: IDX.K, [IDX.W]: IDX.J, [IDX.X]: IDX.k, [IDX.Y]: IDX.P };
    const full = m.filled;
    for (let y = 0; y < sprite.h; y += 1) {
      const wob = Math.round(Math.sin(tick / 18 + y / 9) * (y > 50 ? 1.4 : 0.6));
      const up = 1 - y / sprite.h;
      for (let x = 0; x < sprite.w; x += 1) {
        let c = sprite.px[y * sprite.w + x];
        if (!c) continue;
        const b = bayer(x, y);
        if (m.gone && b < m.gone) continue;
        if (m.blink && b < 9) c = IDX.E;
        else if (swap[c] && up * 0.84 + 0.16 + (b - 8) / 50 < full) c = swap[c];
        buf.set(sx + x + wob, sy + y, c);
      }
    }
    if (m.murk) for (let i = 0; i < 60; i += 1) {
      const a = tick / 60 + i * 0.7;
      buf.oval(w / 2 + Math.cos(a + i) * (24 + (i % 5) * 6), sy + 40 + Math.sin(a * 1.3 + i * 2) * 30, 3, 1.4, i % 3 ? "X" : "Y", (x, y) => bayer(x, y) < 7);
    }
    // Ember: what it is carrying of yours.
    for (let i = 0; i < Math.min(14, m.ember); i += 1) {
      const a = tick / 34 + (i * 6.283) / Math.min(14, m.ember);
      const x = Math.round(w / 2 + Math.cos(a) * 34);
      const y = Math.round(sy + 46 + Math.sin(a) * 12);
      buf.set(x, y, "O"); buf.set(x + 1, y, "P"); buf.set(x, y - 1, (tick >> 2) % 2 ? "O" : "P");
      this.light(x, y, 9);
    }
    // You, very small, with the lamp up.
    const hx = Math.round(w / 2 - 8) + (m.hit ? ((tick >> 1) % 2 ? 1 : -1) : 0);
    const hy = Math.min(h - 38, floor + 24);
    buf.blit(art.hero.up[0], hx, hy);
    buf.blit(art.lantern[(tick >> 3) % 2], hx + 14, hy + 2);
    if (m.shelter) {
      const r = 14 + Math.min(6, Math.floor(m.shelter / 5));
      for (let a = 0; a < 90; a += 1) {
        const q = Math.PI + (a / 90) * Math.PI;
        if ((a + (tick >> 2)) % 4 === 0) continue;
        buf.set(Math.round(hx + 8 + Math.cos(q) * r), Math.round(hy + 14 + Math.sin(q) * r), a % 3 ? "7" : "E");
      }
    }
    for (const p of g.sparks) {
      buf.set(Math.round(p.x), Math.round(p.y), p.k);
      if (p.big) { buf.set(Math.round(p.x) + 1, Math.round(p.y), p.k); buf.set(Math.round(p.x), Math.round(p.y) + 1, p.k); }
    }
    for (const n of m.floats) art.figureText(buf, n.text, n.x + w / 2, n.y - Math.floor(n.age / 3), n.k);

    this.light(hx + 17, hy + 6, 74 + ((tick >> 4) % 3) * 2, 0.95);
    this.light(w / 2, sy + 44, 44 + full * 40, 0.8 + full * 0.5);
    if (m.veil) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (bayer(x, y) < m.veil && y < h - 6) buf.px[y * w + x] = IDX.V;
  }
}
