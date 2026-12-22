/*
  Lamplight Keep: drawing a frame.

  Three pictures: a room seen from above, a fight, and the castle from
  outside. All of them are painted as palette indices into one small
  buffer, with a second buffer of light laid over it, and then resolved
  to colour a cell at a time. Light only ever has three strengths, and
  the seams between them are ordered dither, like the portrait on the
  home page.
*/

import { Surface, IDX, BAYER, bayer, tables, grain, mulberry32 } from "./pixels.js?v=k1";
import * as art from "./art.js?v=k1";
import { picture, small } from "./icons.js?v=k1";
import { foeArt, mini, friend, princess, bird } from "./folk.js?v=k1";
import { prop, paintGround } from "./grounds.js?v=k1";
import { T, W, H, seenBy, tileAt, SPOILS, STEP } from "./castle.js?v=k1";

const RAMP = ["grounds", "halls", "cellars", "tower"];
const BOB = [0, 1, 0, 1];
const SIGN = { patrol: () => picture("sword"), captain: () => picture("crown"), treasure: () => picture("gift"), camp: () => picture("brazier"), shop: () => art.icon("coin"), event: () => small("odd"), boss: () => small("eye"), roof: () => art.icon("moon") };

// Where everybody stands in a fight, in cells, for this size of picture.
export function places(w, h, foes) {
  const floor = Math.round(h * 0.52);
  const across = foes === 1 ? [0.5] : foes === 2 ? [0.29, 0.73] : [0.18, 0.51, 0.84];
  return {
    floor,
    foes: across.map((f) => [Math.round(w * f), floor + 11]),
    hero: [Math.round(w * 0.11), h - 11],
    allies: [0.36, 0.56, 0.76].map((f) => [Math.round(w * f), h - 13]),
  };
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

  present(g, area, below) {
    const name = `${area}|${g.cloak}|${g.night}|${below}`;
    if (name !== this.tableKey) {
      this.tableKey = name;
      const how = { ramp: RAMP[area], cloak: g.cloak, below };
      this.sets = tables({ ...how, night: g.night });
      this.other = below ? null : tables({ ...how, night: !g.night });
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
        if (b < blend) out[at] = (!flat ? oLit : v >= 2 ? oLit : v >= 1 ? oDim : oDark)[px[at]];
        else out[at] = (flat ? lit : v >= 2 ? lit : v >= 1 ? dim : dark)[px[at]];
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
    const { place, hero, tick } = g;
    const indoor = place.area > 0;
    const cx = Math.round(g.cam.x) + (g.shake ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(g.shake / 6) : 0);
    const cy = Math.round(g.cam.y);
    if (!place.ground) place.ground = paintGround(place, g.run ? g.run.seed : "x");
    lum.fill(indoor ? 1.05 : 0);
    buf.px.fill(indoor ? IDX.B : IDX.f);
    if (!indoor) for (let y = 0; y < buf.h; y += 1) for (let x = 0; x < buf.w; x += 1) { const n = grain((x + cx) >> 1, (y + cy) >> 1, 81); buf.px[y * buf.w + x] = n > 0.75 ? IDX.d : n > 0.3 ? IDX.e : IDX.f; }
    const gr = place.ground;
    for (let y = 0; y < buf.h; y += 1) {
      const sy = y + cy;
      if (sy < 0 || sy >= gr.h) continue;
      const x0 = Math.max(0, -cx);
      const x1 = Math.min(buf.w, gr.w - cx);
      if (x1 > x0) buf.px.set(gr.px.subarray(sy * gr.w + cx + x0, sy * gr.w + cx + x1), y * buf.w + x0);
    }

    // Everywhere somebody is looking, the floor says so.
    const drawn = new Set();
    for (const f of place.foes) {
      if (f.gone || f.state === "alert") continue;
      for (const [x, y] of seenBy(place, f, g.unseenBy())) {
        const at = y * W + x;
        if (drawn.has(at)) continue;
        drawn.add(at);
        const sx = x * T - cx;
        const sy = y * T - cy;
        for (let j = 0; j < T; j += 1) for (let i = 0; i < T; i += 1) {
          const n = (i + j + (tick >> 3)) & 3;
          if (n === 0 || ((i === 0 || i === 15 || j === 0 || j === 15) && (i + j) & 1)) buf.set(sx + i, sy + j, f.big ? "O" : "P");
        }
      }
    }
    // The way you've been told to go, and where it ends.
    if (g.path && g.path.length) {
      g.path.forEach(([x, y], i) => { if (i < g.path.length - 1) { buf.rect(x * T + 7 - cx, y * T + 7 - cy, 2, 2, "E"); buf.rect(x * T + 7 - cx, y * T + 9 - cy, 2, 1, "N"); } });
    }
    if (g.mark) {
      const inset = (tick >> 3) % 2;
      const x = g.mark[0] * T - cx + inset;
      const y = g.mark[1] * T - cy + inset;
      const n = T - 1 - inset * 2;
      for (const [a, b, dx, dy] of [[0, 0, 1, 1], [n, 0, -1, 1], [0, n, 1, -1], [n, n, -1, -1]]) for (let i = 0; i < 4; i += 1) { buf.set(x + a + dx * i, y + b, "E"); buf.set(x + a, y + b + dy * i, "E"); buf.set(x + a + dx * i, y + b + dy, "N"); }
    }

    const list = [];
    const add = (s, x, base, lift = 0, flip = false, order = 0) => {
      const sx = Math.round(x - cx);
      const sy = Math.round(base - s.h - lift - cy);
      if (sx > buf.w || sy > buf.h || sx + s.w < 0 || sy + s.h < 0) return;
      list.push({ y: base + order, s, sx, sy, flip });
    };
    for (const d of place.doors) this.door(d, d.x * T - cx, T - cy, place.area, g, d.shut);
    if (place.type !== "roof") this.door(null, 6 * T - cx, (H - 1) * T - cy, place.area, g, true);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const k = place.t[y][x];
      if (k !== "o" && k !== "b") continue;
      const s = prop(place.area, k, x, y);
      add(s, x * T, (y + 1) * T - 1);
      if (place.area === 1 && k === "b") this.light(x * T + 12 - cx, y * T - cy, 34);
    }
    if (place.area === 1 || place.area === 3) for (const x of [0, 12]) for (const y of [3, 7, 11]) this.light(x * T + 8 - cx, y * T + 8 - cy, 40, 0.8);
    for (const o of place.things) this.thing(o, g, add, cx, cy);
    for (const f of place.foes) {
      if (f.gone) continue;
      const part = f.go > 0 ? f.go / STEP : 0;
      const x = (f.x + (f.fx - f.x) * part) * T;
      const y = (f.y + (f.fy - f.y) * part) * T;
      const frame = f.go > 0 ? (tick >> 3) % 2 : (tick >> 5) % 2;
      const type = g.typeOf(f.lead);
      if (f.boss) add(foeArt(f.lead, type), x - 36, y + 20, (tick >> 5) % 2, false, 2);
      else {
        // Friends of theirs, a step behind.
        const back = { u: [0, 1], d: [0, -1], l: [1, 0], r: [-1, 0] }[f.face];
        f.party.slice(1).forEach((id, i) => add(mini(id, f.face, (frame + i) % 2, g.typeOf(id)), x + back[0] * 5 + (back[1] ? (i ? 5 : -5) : 0), y + 14 + back[1] * 3 + (back[0] ? (i ? 3 : -3) : 0), 0, false, -1));
        add(mini(f.lead, f.face, frame, type), x, y + 15);
        if (f.state === "alert") add(art.marks.bang, x + 5, y - 4 - Math.min(3, tick % 6), 0, false, 40);
        else {
          const p = picture(SPOILS[f.reward].icon) || art.icon(SPOILS[f.reward].icon);
          add(this.bubble(f.reward, p), x - 1, y - 2 - ((tick >> 5) % 2), 0, false, 60);
          if (f.state === "heard") add(small("odd"), x + 14, y + 4, 0, false, 61);
        }
      }
      if (indoor && g.typeOf(f.lead) === "fire") this.light(x + 8 - cx, y + 4 - cy, 34);
    }
    if (g.pebble) {
      const p = g.pebble;
      const t = p.age / p.for;
      const x = p.x0 + (p.x1 - p.x0) * t;
      const y = p.y0 + (p.y1 - p.y0) * t - Math.sin(t * Math.PI) * 26;
      buf.rect(Math.round(x - cx), Math.round(y - cy), 3, 3, "v"); buf.set(Math.round(x - cx), Math.round(y - cy), "u"); buf.set(Math.round(x - cx) + 2, Math.round(y - cy) + 2, "x");
    }
    if (g.bird) {
      const b = g.bird;
      add(bird[(tick >> 3) % 2], b.x, b.y, 0, false, 200);
    }

    // You.
    const [hx, hy] = g.heroAt();
    if (!hero.hidden) {
      const way = { u: "up", d: "down", l: "side", r: "side" }[hero.dir];
      const moving = hero.go > 0;
      const step = moving ? (hero.steps % 2 ? 1 : 3) : 0;
      const lift = moving ? BOB[(tick >> 2) % 2] : 0;
      add(art.hero[way][moving && hero.go > hero.pace * 0.35 ? step : 0], hx, hy + 14, lift, hero.dir === "l", 0.5);
      const lx = { l: -3, r: 14, u: 13, d: -2 }[hero.dir];
      add(art.lantern[(tick >> 3) % 2], hx + lx, hy + 13, lift, false, hero.dir === "u" ? 0.4 : 0.6);
    }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) buf.blit(o.s, o.sx, o.sy, o.flip);
    // Tall grass closes over your boots, and a curtain over the rest.
    const [tx, ty] = [hero.x, hero.y];
    if (!hero.hidden && tileAt(place, tx, ty) === "," && hero.go < 4) this.hide(place.area, tx * T - cx, ty * T - cy);
    this.sparks(g, cx, cy);
    if ((indoor || g.night) && !hero.hidden) this.light(hx + 8 - cx, hy + 6 - cy, 56 + ((tick >> 4) % 3) * 2, 1.05);
    if (!indoor && g.night) for (const f of place.foes) if (!f.gone) this.light(f.x * T + 8 - cx, f.y * T + 6 - cy, 22, 0.7);
    this.present(g, place.area, indoor);
  }

  hide(area, x, y) {
    const { buf } = this;
    if (area === 0) { for (let j = 0; j < 9; j += 1) for (let i = 0; i < T; i += 1) { const c = art.tallGrass.get(i, j + 2); if (c) buf.set(x + i, y + 7 + j, c); } return; }
    for (let j = -4; j < T; j += 1) for (let i = 0; i < T; i += 1) if (bayer(i, j + 8) < 6) buf.set(x + i, y + j, "1");
  }

  bubble(id, p) {
    const key = `bubble${id}`;
    if (!this[key]) {
      const s = new Surface(18, 19);
      s.rect(1, 0, 16, 15, "m"); s.rect(0, 1, 18, 13, "m"); s.rect(1, 14, 16, 1, "o"); s.rect(7, 15, 4, 2, "m"); s.rect(8, 17, 2, 1, "o");
      s.blit(p, Math.floor((18 - p.w) / 2), Math.floor((15 - p.h) / 2));
      this[key] = s;
    }
    return this[key];
  }

  thing(o, g, add, cx, cy) {
    const { tick } = g;
    const x = o.x * T;
    const base = (o.y + 1) * T - 1;
    switch (o.kind) {
      case "chest": add(art.chest[o.open ? 1 : 0], x, base); if (!o.open) this.light(x + 8 - cx, base - 6 - cy, 24); break;
      case "fire":
        add(art.brazier.on[(tick >> 3) % 2], x, base);
        this.light(x + 8 - cx, base - 8 - cy, 74 + ((tick >> 3) % 2) * 2, 1.15);
        break;
      case "peddler": add(art.peddler, x, base + 1, (tick >> 5) % 6 === 0 ? 1 : 0); this.light(x + 8 - cx, base - 8 - cy, 46); break;
      case "princess": add(princess[(tick >> 2) % 47 === 0 ? 1 : 0], x, base + 1); this.light(x + 8 - cx, base - 10 - cy, 40); break;
      case "lamp":
        add(g.lampLit ? art.brazier.on[(tick >> 3) % 2] : art.brazier.off, x, base);
        if (g.lampLit) this.light(x + 8 - cx, base - 10 - cy, 130 + ((tick >> 4) % 3) * 4, 1.3);
        break;
      case "npc": {
        const s = { gardener: art.keeper, painter: art.painter, well: art.well, statue: art.statue, easel: art.easel, bell: art.bell, cat: friend("cat"), mirror: art.crystal[1], guard: mini("pike", "d", 0, "steel"), sign: art.sign, squire: friend("squire"), books: picture("ledger") }[o.look] || art.statue;
        add(s, x + 8 - Math.floor(s.w / 2), base + 1, ["gardener", "painter", "guard"].includes(o.look) && (tick >> 5) % 8 === 0 ? 1 : 0);
        this.light(x + 8 - cx, base - 8 - cy, 44);
        break;
      }
      default:
    }
  }

  door(d, x, y, area, g, shut) {
    const b = this.buf;
    if (x < -20 || y < -40 || x > b.w + 4 || y > b.h + 4) return;
    const c = area === 0 ? ["x", "u", "v", "w"] : ["1", "6", "5", "3"];
    b.rect(x - 2, y - 5, 20, 22, c[0]); b.rect(x - 1, y - 4, 18, 3, c[1]); b.rect(x - 1, y - 1, 18, 1, c[3]);
    b.rect(x - 1, y, 3, 16, c[2]); b.rect(x + 14, y, 3, 16, c[2]); b.rect(x - 1, y, 1, 16, c[1]);
    if (shut) {
      b.rect(x + 2, y, 12, 16, "g"); for (const i of [4, 8, 12]) b.rect(x + 1 + i, y, 1, 16, "h");
      b.rect(x + 2, y + 4, 12, 1, "x"); b.rect(x + 2, y + 11, 12, 1, "x"); b.rect(x + 11, y + 7, 2, 2, "k");
    } else {
      b.rect(x + 2, y, 12, 16, "B");
      for (let i = 0; i < 12; i += 1) for (let j = 0; j < 6; j += 1) if (bayer(x + i, j) < 10 - j * 2) b.set(x + 2 + i, y + 15 - j, area === 0 ? "P" : "Q");
    }
    if (!d) return;
    // A sign over it, for people who can't knock.
    const sign = SIGN[d.to.type]();
    b.rect(x - 1, y - 21, 18, 16, "h"); b.rect(x, y - 20, 16, 14, "m"); b.rect(x, y - 7, 16, 1, "o"); b.rect(x + 2, y - 5, 1, 2, "h"); b.rect(x + 13, y - 5, 1, 2, "h");
    b.blit(sign, x + 8 - Math.floor(sign.w / 2), y - 13 - Math.floor(sign.h / 2));
    if (g.night || area > 0) this.light(x + 8, y - 10, 26, 0.9);
    void g;
  }

  /* ---------- a fight ---------- */

  wall(area, w, h, floor) {
    const key = `${area}`;
    if (this.walls.has(key)) return this.walls.get(key);
    const s = new Surface(w, h);
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      let c;
      const b = (bayer(x, y) - 8) / 16;
      if (y < floor) {
        if (area === 0) {
          // The lawn, a tall hedge, and sky over it.
          const top = floor - 34 - (Math.floor(x / 26) % 2 ? 7 : 0);
          if (y < top) c = y / floor + b * 0.24 < 0.2 ? "r" : "s";
          else { const leaf = grain(x >> 1, y >> 1, 81) + b * 0.3; c = y === top ? "f" : y < top + 3 ? (leaf > 0.4 ? "b" : "c") : leaf > 0.8 ? "c" : leaf > 0.4 ? "d" : leaf > 0.1 ? "e" : "f"; }
        } else if (area === 1) c = y > floor - 26 ? (y === floor - 26 ? "k" : y === floor - 25 ? "h" : x % 14 === 0 || y === floor - 22 || y === floor - 4 ? "h" : x % 14 === 1 ? "i" : "g") : grain(x >> 2, y >> 1, 33) > 0.8 ? "2" : "3";
        else { const row = Math.floor(y / 9); const bx = x + (row % 2) * 9; c = y % 9 === 8 || bx % 18 === 0 ? "1" : y % 9 === 0 ? "3" : "2"; }
      } else if (y < floor + 2) c = area === 0 ? "e" : "5";
      else {
        const depth = (y - floor) / (h - floor);
        const back = 5.2 / (depth + 0.42);
        const along = back - Math.floor(back);
        const side = ((x - w / 2) * back) / 30 + 0.5;
        const across = side - Math.floor(side);
        if (area === 0) c = (Math.floor(back) + Math.floor(side)) % 2 ? (b + 0.5 > 0.94 ? "a" : "b") : grain(x, y, 4) > 0.93 ? "a" : b > 0.38 ? "b" : "c";
        else if (area === 3) c = (Math.floor(back) + Math.floor(side)) % 2 ? "3" : "4";
        else if (area === 1) c = across < 0.045 * back * 0.5 ? "2" : grain(Math.floor(side), y >> 1, 81) > 0.75 ? "4" : "3";
        else c = across < 0.045 * back * 0.5 || along > 0.9 ? "2" : along > 0.78 ? "4" : grain(Math.floor(side), Math.floor(back), 81) > 0.7 ? "4" : "3";
        if (area === 1 && Math.abs(x - w / 2) < 26 + depth * 46) { const e = 26 + depth * 46 - Math.abs(x - w / 2); c = e < 2 ? "k" : e < 5 ? "H" : along > 0.85 ? "H" : "G"; }
      }
      s.set(x, y, c);
    }
    if (area === 1) for (const x of [0.08, 0.36, 0.64, 0.92]) { const px = Math.round(w * x) - 8; s.rect(px, 0, 16, floor - 34, "G"); s.rect(px + 12, 0, 4, floor - 34, "H"); s.rect(px + 5, 14, 6, 6, "k"); s.rect(px + 6, 15, 4, 4, "J"); for (let i = 0; i < 8; i += 1) s.rect(px + i, floor - 34 + i, 16 - i * 2, 1, "G"); }
    if (area === 2) { for (const x of [0.14, 0.86]) { const px = Math.round(w * x); s.oval(px, 24, 9, 9, "1"); s.oval(px, 24, 7, 7, "B"); s.rect(px - 2, 30, 5, floor - 30, "S"); s.rect(px - 1, 30, 1, floor - 30, "R"); } s.rect(0, floor - 3, w, 4, "S"); for (let x = 0; x < w; x += 1) if ((x * 7) % 11 < 4) s.set(x, floor - 3, "R"); }
    if (area === 3) { const rng = mulberry32(5); for (const x of [0.2, 0.5, 0.8]) { const px = Math.round(w * x) - 11; s.rect(px, 4, 23, floor - 24, "4"); s.rect(px + 2, 6, 19, floor - 28, "B"); s.rect(px, 4, 23, 1, "6"); s.rect(px + 11, 6, 1, floor - 28, "4"); s.rect(px + 2, 24, 19, 1, "4"); for (let i = 0; i < 9; i += 1) s.set(px + 3 + rng.int(17), 7 + rng.int(floor - 32), i % 3 ? "Y" : "E"); } }
    this.walls.set(key, s);
    return s;
  }

  drawFight(g) {
    const { buf, lum } = this;
    const { tick } = g;
    const m = g.stand; // the picture of the fight, as far as it's been told
    const { w, h } = buf;
    const area = g.place.area;
    const below = area > 0;
    const at = places(w, h, Math.max(1, m.foes.length));
    const shake = m.shake ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(m.shake / 4) : 0;
    const wall = this.wall(area, w, h, at.floor);
    if (shake) { buf.px.fill(IDX.B); buf.blit(wall, shake, 0); } else buf.px.set(wall.px);
    lum.fill(below ? 0.55 : 0.6);
    const shadow = (x, y, r) => { for (let i = -r; i <= r; i += 1) for (let j = -3; j <= 3; j += 1) if ((i / r) ** 2 + (j / 3) ** 2 < 1 && bayer(i + 64, j + 8) < 10) buf.set(x + i, y + j, below ? "1" : "e"); };
    m.foes.forEach((f, i) => {
      const [fx, fy] = at.foes[i];
      f.x = fx;
      f.y = fy;
      if (f.gone >= 16) return;
      if (!f.gone) shadow(fx, fy, 26);
      const s = foeArt(f.id, f.type);
      const push = f.lunge ? Math.sin((f.lunge / 16) * Math.PI) : 0;
      const bob = f.gone ? 0 : Math.round(Math.sin(tick / 26 + i * 2) * 1.4);
      const x0 = fx - 44 + shake + (f.hurt ? ((tick >> 1) % 2 ? 2 : -2) : 0);
      const y0 = fy - 78 + bob + Math.round(push * 10);
      for (let y = 0; y < s.h; y += 1) {
        const wob = Math.round(Math.sin(tick / 18 + y / 9 + i) * (y > 50 ? 1.1 : 0.4));
        for (let x = 0; x < s.w; x += 1) {
          let c = s.px[y * s.w + x];
          if (!c) continue;
          const b = bayer(x, y);
          if (f.gone && b < f.gone) continue;
          if (f.flash && b < 10) c = IDX[f.tint || "E"];
          buf.set(x0 + x + wob, y0 + y, c);
        }
      }
      if (f.block) for (let a = 0; a < 60; a += 1) { if ((a + (tick >> 3)) % 3 === 0) continue; const q = (a / 60) * Math.PI * 2; buf.set(Math.round(fx + Math.cos(q) * 34), Math.round(fy - 36 + Math.sin(q) * 40), a % 4 ? "s" : "E"); }
      if (f.burn && !f.gone) for (let k = 0; k < Math.min(8, f.burn); k += 1) { const t = (tick + k * 13) % 40; const x = fx - 24 + ((k * 17) % 48); buf.set(x, fy - 8 - t, t < 20 ? "O" : "Q"); buf.set(x, fy - 9 - t, "P"); this.light(x, fy - 8 - t, 7); }
      if (f.chill && !f.gone) for (let k = 0; k < Math.min(8, f.chill * 2); k += 1) { const t = (tick + k * 19) % 64; buf.set(fx - 26 + ((k * 13) % 52), fy - 66 + t, "t"); }
      if (f.shock && !f.gone && (tick >> 3) % 4 === 0) { const x = fx - 20 + ((tick * 7) % 40); buf.line(x, fy - 60, x + 5, fy - 50, "k"); buf.line(x + 5, fy - 50, x - 1, fy - 42, "k"); }
      if (f.stun && !f.gone) for (let k = 0; k < 3; k += 1) { const a = tick / 14 + k * 2.1; buf.rect(Math.round(fx + Math.cos(a) * 18), Math.round(fy - 74 + Math.sin(a) * 4), 2, 2, "k"); }
      if (m.target === f.uid && m.foes.filter((o) => !o.gone).length > 1 && !f.gone) { const y = fy - 84 + ((tick >> 4) % 2); for (let k = 0; k < 4; k += 1) buf.rect(fx - 4 + k, y + k, 9 - k * 2, 1, "O"); }
      this.light(fx, fy - 36, 54, 0.95);
    });
    // You, and whoever's come with you.
    const [hx, hy] = at.hero;
    m.hx = hx;
    m.hy = hy;
    shadow(hx, hy, 9);
    const hop = m.leap ? Math.round(Math.sin((m.leap / 12) * Math.PI) * 5) : 0;
    const hurt = m.hurt ? ((tick >> 1) % 2 ? 2 : -2) : 0;
    if (!(m.hurt && (tick >> 2) % 2)) { buf.blit(art.hero.up[0], hx - 8 + hurt, hy - 19 - hop); buf.blit(art.lantern[(tick >> 3) % 2], hx + 6 + hurt, hy - 13 - hop); }
    this.light(hx + 8, hy - 10, 62 + ((tick >> 4) % 3) * 2, 0.95);
    if (m.block) for (let a = 0; a < 40; a += 1) { if ((a + (tick >> 2)) % 4 === 0) continue; const q = Math.PI + (a / 40) * Math.PI; const r = 13 + Math.min(5, Math.floor(m.block / 6)); buf.set(Math.round(hx + Math.cos(q) * r), Math.round(hy - 6 + Math.sin(q) * r), a % 3 ? "s" : "E"); }
    m.allies.forEach((a, i) => {
      const [ax, ay] = at.allies[i];
      a.x = ax;
      a.y = ay;
      const s = friend(a.id);
      const up = a.leap ? Math.round(Math.sin((a.leap / 14) * Math.PI) * 9) : (tick >> 5) % 2 && i % 2 ? 1 : 0;
      if (a.gone >= 16) return;
      shadow(ax, ay, 9);
      for (let y = 0; y < s.h; y += 1) for (let x = 0; x < s.w; x += 1) { const c = s.px[y * s.w + x]; if (c && !(a.gone && bayer(x, y) < a.gone)) buf.set(ax - 10 + x + (a.hurt ? ((tick >> 1) % 2 ? 1 : -1) : 0), ay - s.h + y - up, a.hurt && bayer(x, y) < 8 ? IDX.G : c); }
      this.light(ax, ay - 8, a.id === "imp" ? 40 : 26, 0.9);
    });
    for (const b of m.beams) {
      // Something thrown: a dotted line of its own colour.
      const t = 1 - b.left / b.for;
      for (let k = 0; k < 7; k += 1) { const u = Math.max(0, t - k * 0.05); const x = Math.round(b.x0 + (b.x1 - b.x0) * u); const y = Math.round(b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * b.arc); buf.rect(x, y, k < 2 ? 3 : 2, k < 2 ? 3 : 2, b.k[Math.min(b.k.length - 1, k >> 1)]); if (!k) this.light(x, y, 18); }
    }
    this.sparks(g, 0, 0);
    for (const n of m.floats) {
      const y = n.y - Math.floor(n.age / 2.4);
      art.figureText(buf, n.text, n.x, y, n.k);
      if (n.big) art.figureText(buf, n.text, n.x, y - 1, n.k);
    }
    if (m.veil) for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (bayer(x, y) < m.veil) buf.px[y * w + x] = IDX.V;
    this.present(g, area, below);
  }

  /* ---------- the castle, from the road ---------- */

  drawOutside(g) {
    const { buf, lum } = this;
    const { w, h } = buf;
    const { tick } = g;
    const key = `out${w}x${h}`;
    if (!this.walls.has(key)) this.walls.set(key, castleFront(w, h));
    const { s, lamp, window: win } = this.walls.get(key);
    buf.px.set(s.px);
    lum.fill(0);
    if (g.lampLit) { buf.oval(lamp[0], lamp[1], 4, 4, "O"); buf.oval(lamp[0], lamp[1] + 1, 2.4, 2.6, "P"); buf.set(lamp[0], lamp[1] + 1, "E"); this.light(lamp[0], lamp[1], 90 + ((tick >> 4) % 3) * 3, 1.2); for (let i = 0; i < 28; i += 1) { const a = (i / 28) * Math.PI * 2 + tick / 300; const r = 11 + ((i * 7 + (tick >> 3)) % 13); buf.set(Math.round(lamp[0] + Math.cos(a) * r), Math.round(lamp[1] + Math.sin(a) * r), "P"); } }
    buf.rect(win[0], win[1], 5, 7, "P"); buf.rect(win[0] + 2, win[1], 1, 7, "h");
    // Somebody at the window, now and then.
    if ((tick >> 7) % 3) { buf.rect(win[0] + 1, win[1] + 3, 3, 4, "K"); buf.rect(win[0] + 2, win[1] + 4, 1, 2, "C"); buf.rect(win[0] + 1, win[1] + 2, 3, 1, "k"); }
    this.light(win[0] + 2, win[1] + 3, 22, 1);
    // A paper bird, on its way down.
    const t = (tick % 900) / 900;
    if (t < 0.6) buf.blit(bird[(tick >> 3) % 2], Math.round(win[0] - t * 130 + Math.sin(t * 22) * 9), Math.round(win[1] + t * t * h * 1.1), true);
    if (g.night) for (let i = 0; i < 12; i += 1) if ((tick + i * 37) % 190 < 110) { const x = Math.round(w * grain(i, 1, 61) + Math.sin(tick / 90 + i * 2.1) * 8); const y = Math.round(h - 14 - grain(i, 2, 61) * 34 + Math.cos(tick / 70 + i) * 5); buf.set(x, y, "P"); this.light(x, y, 8, 0.8); }
    this.present(g, 0, false);
  }
}

function castleFront(w, h) {
  const s = new Surface(w, h);
  const ground = h - 34;
  const rng = mulberry32(11);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const b = (bayer(x, y) - 8) / 16;
    let c = y / ground + b * 0.3 < 0.28 ? "q" : y / ground + b * 0.3 < 0.62 ? "r" : "s";
    const hill = ground - 16 - Math.sin(x / 38) * 9 - Math.sin(x / 17 + 2) * 4;
    if (y > hill) c = y - hill < 2 ? "c" : b > 0.1 ? "d" : "e";
    s.set(x, y, c);
  }
  for (let i = 0; i < 5; i += 1) { const x = Math.floor(rng() * w); const y = 10 + Math.floor(rng() * h * 0.3); s.oval(x, y, 11, 2.4, "t"); s.oval(x + 7, y - 2, 6, 2, "t"); }
  const stone = (x0, y0, ww, hh) => { for (let y = 0; y < hh; y += 1) for (let x = 0; x < ww; x += 1) { const row = Math.floor((y0 + y) / 5); const v = x / ww + (bayer(x, y) - 8) / 40; s.set(x0 + x, y0 + y, (y0 + y) % 5 === 4 || (x0 + x + (row % 2) * 5) % 10 === 0 ? "x" : v < 0.3 ? "u" : v < 0.72 ? "v" : "w"); } for (let x = 0; x < ww; x += 6) { s.rect(x0 + x, y0 - 4, 4, 4, x / ww < 0.6 ? "v" : "w"); s.rect(x0 + x, y0 - 4, 4, 1, "u"); } };
  const roof = (x0, y0, ww, hh) => { for (let y = 0; y < hh; y += 1) { const half = (ww / 2) * (y / hh); for (let x = -half; x <= half; x += 1) s.set(Math.round(x0 + ww / 2 + x), y0 + y, y % 4 === 3 ? "z" : x < -half * 0.2 ? "A" : "y"); } };
  const slot = (x, y, lit) => { s.rect(x, y, 3, 6, lit ? "P" : "N"); };
  const tx = Math.round(w * 0.82);
  // the far wings, the keep, the gate
  stone(tx - 70, ground - 44, 130, 50);
  stone(tx - 64, ground - 70, 24, 40); roof(tx - 67, ground - 92, 30, 20); slot(tx - 54, ground - 56, true);
  stone(tx + 20, ground - 76, 30, 60); roof(tx + 17, ground - 100, 36, 22); slot(tx + 33, ground - 60, false);
  const top = Math.max(26, ground - 190);
  stone(tx - 14, top + 22, 28, ground - top - 20);
  stone(tx - 18, top + 18, 36, 8);
  // the lamp room, dark
  s.rect(tx - 11, top + 2, 22, 13, "N"); for (const x of [-11, -4, 3, 10]) s.rect(tx + x, top + 2, 1, 13, "v"); s.rect(tx - 13, top + 13, 26, 2, "u");
  roof(tx - 16, top - 16, 32, 18); s.rect(tx, top - 24, 1, 8, "x"); s.rect(tx + 1, top - 24, 7, 4, "G"); s.rect(tx + 6, top - 23, 2, 2, "H");
  for (let i = 0; i < 4; i += 1) slot(tx - 1, top + 62 + i * 26, i === 2);
  for (const x of [-48, -34, 26, 40]) slot(tx + x, ground - 28, x > 0);
  // hedges in front, and the road
  for (let x = 0; x < w; x += 1) { const top2 = ground - 9 - (Math.floor(x / 19) % 2 ? 3 : 0); for (let y = top2; y < ground + 5; y += 1) { const leaf = grain(x >> 1, y >> 1, 81); s.set(x, y, y === top2 ? "f" : y < top2 + 2 ? "b" : leaf > 0.7 ? "c" : leaf > 0.3 ? "d" : "e"); } }
  for (let y = ground + 5; y < h; y += 1) for (let x = 0; x < w; x += 1) { const g = grain(x, y, 4); const road = Math.abs(x - (tx - 30 - (y - ground) * 1.5)) < 7 + (y - ground) * 0.5; s.set(x, y, road ? (g > 0.9 ? "p" : g > 0.8 ? "o" : "n") : g > 0.95 ? "a" : bayer(x, y) < 5 ? "c" : "b"); }
  for (let i = 0; i < 22; i += 1) s.blit(art.flowers[rng.int(3)], rng.int(w), ground + 8 + rng.int(22));
  s.blit(art.hero.up[0], tx - 48, ground + 4); s.blit(art.lantern[0], tx - 35, ground + 12);
  return { s, lamp: [tx, top + 9], window: [tx - 2, top + 32] };
}
