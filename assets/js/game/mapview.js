/*
  The Long Road to Dawnspire: putting a frame of the map together.

  Every drawing comes from look.js. This file decides what goes where, in
  what order, and draws the things that are rules and not pictures: where
  somebody's looking, the wind, the light you carry, the way you're going.
*/

import * as Look from "./look.js?v=k2";
import { T, FACE, STEP, BOAT, seenBy, tileAt, windy, sunbeam } from "./castle.js?v=k2";
import { mapName } from "./story.js?v=k2";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TALLS = { wick: "tree", desert: "palm", seaside: "rock", forest: "tree", field: "haystack", halls: "pillar", cellars: "barrel", dawnspire: "bookcase", cave: "rock", ruins: "pillar", inside: "bookcase" };
const LOWS = { wick: "crate", desert: "pot", seaside: "lobster-pot", forest: "stump", field: "crate", halls: "chair", cellars: "crate", dawnspire: "chair", cave: "rock", ruins: "pot", inside: "crate" };
const grain = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export class MapView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.shade = document.createElement("canvas");
    this.sctx = this.shade.getContext("2d");
    this.w = canvas.width;
    this.h = canvas.height;
  }

  size(w, h) {
    this.w = w;
    this.h = h;
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    if (this.shade.width !== w || this.shade.height !== h) { this.shade.width = w; this.shade.height = h; this.img = this.sctx.createImageData(w, h); this.lum = new Float32Array(w * h); }
  }

  // Where a place in the room is on the picture.
  at(g, x, y) { return [x * T - this.cx, y * T - this.cy]; }

  draw(g) {
    const { ctx, w, h } = this;
    this.size(this.w, this.h);
    const { place: p, hero, tick, run } = g;
    ctx.imageSmoothingEnabled = false;
    const shake = g.shake ? ((tick >> 1) % 2 ? 1 : -1) * Math.ceil(g.shake / 6) : 0;
    const cx = (this.cx = Math.round(g.cam.x) + shake);
    const cy = (this.cy = Math.round(g.cam.y));
    const t = (tick * 1000) / 60;
    ctx.fillStyle = "#0b0a14";
    ctx.fillRect(0, 0, w, h);
    if (!p) return;
    Look.ground(ctx, p, cx, cy, t);
    const X = (x) => Math.round(x * T + T / 2 - cx);
    const Y = (y) => Math.round((y + 1) * T - 1 - cy);

    this.beam(p, tick);
    this.sights(g, p, tick);
    this.going(g, tick);

    /* everything that stands up, back to front */
    const list = [];
    const add = (y, fn, order = 0) => list.push({ y: y + order, fn });
    for (let y = 0; y < p.h; y += 1) for (let x = 0; x < p.w; x += 1) {
      const k = p.t[y][x];
      if (k === "o" || k === "b") add(y, () => Look.draw(ctx, `prop/${(k === "o" ? TALLS : LOWS)[p.look] || "rock"}`, X(x), Y(y), { t: t + x * 90, look: p.look, gx: x, gy: y }));
      else if (k === "G" || k === "1" || k === "2") add(y, () => Look.draw(ctx, "prop/gate", X(x), Y(y), { act: tileAt(p, x, y) === "G" ? "shut" : "open", t, look: p.look }));
    }
    for (const e of p.exits) add(e.y, () => { Look.draw(ctx, "prop/exit", X(e.x), Y(e.y), { act: e.shut ? "shut" : "open", t, look: p.look }); }, -1);
    for (const l of Object.values(p.links)) add(l.y, () => { const name = { ladder: "ladder", roof: "buried-roof", door: "door", well: "well", hatch: "ladder-down", "house-door": null, "cave-mouth": "cave" }[l.name]; if (l.shut) Look.draw(ctx, "prop/sandheap", X(l.x), Y(l.y), { t }); else if (name) Look.draw(ctx, `prop/${name}`, X(l.x), Y(l.y), { t, look: p.look }); }, -0.9);
    for (const o of p.things) if (!o.off) add(o.flat ? o.y - 0.95 : o.y + o.h - 1, () => this.thing(g, o, t, X, Y));
    for (const b of p.boats) {
      const u = b.move / BOAT;
      const [bx, by] = [b.x + (b.fx - b.x) * u, b.y + (b.fy - b.y) * u];
      add(b.y - 0.9, () => Look.draw(ctx, "prop/boat", Math.round((bx + b.w / 2) * T - cx), Y(by) + (Math.sin(tick / 26 + b.x) > 0.5 ? 1 : 0), { t }));
    }
    for (const o of p.people) if (!o.off) add(o.y, () => Look.draw(ctx, `map/${o.who}`, X(o.x), Y(o.y), { act: o.act || "stand", dir: o.dir || "d", t: t + o.x * 170 }));
    for (const o of p.animals || []) if (!o.off) { const u = o.go > 0 ? o.go / (o.pace || 12) : 0; add(o.y, () => Look.draw(ctx, `map/${o.who}`, X(o.x + (o.fx - o.x) * u), Y(o.y + (o.fy - o.y) * u), { act: o.go > 0 ? "walk" : "stand", dir: o.dir, t: t + o.x * 170 })); }
    for (const f of p.foes) if (!f.gone && f.state !== "lurk") {
      const u = f.go > 0 ? f.go / (f.pace || STEP) : 0;
      const [fx, fy] = [f.x + (f.fx - f.x) * u, f.y + (f.fy - f.y) * u];
      const act = f.watcher ? (windy(p) ? "shut" : f.state === "alert" ? "spot" : "stand") : f.state === "asleep" ? "sleep" : ["alert", "hunt"].includes(f.state) ? "spot" : f.go > 0 ? "walk" : "stand";
      add(fy, () => {
        const back = FACE[f.face] || [0, 1];
        f.party.slice(1).forEach((id, i) => Look.draw(ctx, `map/${mapName(id)}`, X(fx) - back[0] * 8 + (back[1] ? (i ? 8 : -8) : 0), Y(fy) - 3 - back[1] * 4, { act, dir: f.face, t: t + i * 400 }));
        Look.draw(ctx, `map/${mapName(f.lead)}`, X(fx), Y(fy) - (f.watcher ? 6 + Math.round(Math.sin(tick / 20) * 2) : 0), { act, dir: f.face, t });
        if (f.state === "alert" || f.state === "hunt") this.mark("!", X(fx), Y(fy) - 32 - Math.min(4, tick % 7));
        else if (f.state === "heard") this.mark("?", X(fx) + 8, Y(fy) - 28);
        else if (f.state === "asleep") this.mark("z", X(fx) + 7 + ((tick >> 5) % 3), Y(fy) - 26 - ((tick >> 4) % 6));
        else if (f.reward && !f.boss) this.prize(f.reward, X(fx), Y(fy) - 26 - ((tick >> 5) % 2));
      });
    }
    if (!hero.off) {
      const [hx, hy] = g.heroAt();
      const act = hero.act || (hero.go > 0 ? "walk" : tileAt(p, hero.x, hero.y) === "," ? "hide" : "stand");
      add(hy / T, () => {
        const x = Math.round(hx + T / 2 - cx);
        const y = Math.round(hy + T - 1 - cy);
        const gear = [...(run ? run.wear || [] : [])];
        if (run && run.torch && run.torchUp) gear.push("torch");
        Look.draw(ctx, `map/hero-${run && run.who === "her" ? "her" : "him"}`, x, y, { act, dir: hero.dir, t, gear, neck: run ? run.neck : undefined, flash: hero.flash > 0 ? "hit" : null });
        if (hero.held) Look.draw(ctx, `prop/${hero.held}`, x, y - 30, { t });
        if (act === "hide") { ctx.fillStyle = "rgba(20,30,24,.25)"; ctx.fillRect(x - 8, y - 6, 16, 6); }
      }, 0.1);
    }
    list.sort((a, b) => a.y - b.y);
    for (const o of list) o.fn();
    Look.over(ctx, p, cx, cy, t);
    if (g.pebble) { const b = g.pebble; const u = b.age / b.for; ctx.fillStyle = "#1a1420"; ctx.fillRect(Math.round(b.x0 + (b.x1 - b.x0) * u - cx) - 1, Math.round(b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * 26 - cy) - 1, 4, 4); ctx.fillStyle = "#d9d2c2"; ctx.fillRect(Math.round(b.x0 + (b.x1 - b.x0) * u - cx), Math.round(b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * 26 - cy), 2, 2); }
    if (g.bird) Look.draw(ctx, "prop/bird", Math.round(g.bird.x - cx), Math.round(g.bird.y - cy), { act: g.bird.down ? "stand" : "fly", t, flip: g.bird.vx > 0 });
    for (const s of g.sparks) { ctx.fillStyle = s.c || "#ffe9a8"; const n = s.big ? 2 : 1; ctx.fillRect(Math.round(s.x - cx), Math.round(s.y - cy), n, n); }
    this.wind(p, tick);
    this.air(g, p, tick);
    this.dark(g, p, tick);
    this.fade(g.fade || 0);
  }

  thing(g, o, t, X, Y) {
    const { ctx } = this;
    const x = Math.round((o.x + o.w / 2) * T - this.cx);
    const y = Y(o.y + o.h - 1);
    const act = o.name === "lamp" ? (o.lit ? "lit" : o.catching ? "catching" : "dead") : o.name === "torch-stand" ? (o.lit ? "lit" : "dead") : o.name === "chest" || o.name === "hum-chest" ? (o.open ? "open" : "shut") : o.name === "lever" ? (g.place.lever ? "on" : "off") : o.act || "stand";
    const name = { mirror: "mirror", paperbird: "bird" }[o.name] || o.name;
    Look.draw(ctx, `prop/${name}`, x, y, { act, t, tone: o.tone || 0, look: g.place.look, flip: o.name === "mirror" && o.turn === "\\" });
    if (o.name === "plate" && o.roll) Look.draw(ctx, "prop/roll", x, y - 3, { t });
  }

  // Everywhere somebody is looking, the floor says so.
  sights(g, p, tick) {
    const { ctx } = this;
    const less = g.unseenBy();
    const on = new Map();
    for (const f of p.foes) {
      if (f.gone || f.state === "alert") continue;
      for (const [x, y] of seenBy(p, f, less)) on.set(y * p.w + x, f.watcher ? "eye" : f.state === "hunt" ? "hunt" : on.get(y * p.w + x) || "look");
    }
    const beat = 0.2 + Math.sin(tick / 16) * 0.05;
    for (const [k, how] of on) {
      const [x, y] = this.at(g, k % p.w, Math.floor(k / p.w));
      const c = { look: "255,214,96", eye: "196,130,255", hunt: "255,96,72" }[how];
      ctx.fillStyle = `rgba(${c},${beat + (how === "look" ? 0.06 : 0.14)})`;
      ctx.fillRect(x, y, T, T);
      ctx.fillStyle = `rgba(${c},.75)`;
      if (!on.has(k - 1)) ctx.fillRect(x, y, 1, T);
      if (!on.has(k + 1)) ctx.fillRect(x + T - 1, y, 1, T);
      if (!on.has(k - p.w)) ctx.fillRect(x, y, T, 1);
      if (!on.has(k + p.w)) ctx.fillRect(x, y + T - 1, T, 1);
    }
  }

  going(g, tick) {
    const { ctx } = this;
    if (g.path) g.path.slice(0, -1).forEach(([x, y]) => { const [a, b] = this.at(g, x, y); ctx.fillStyle = "rgba(20,14,28,.55)"; ctx.fillRect(a + 6, b + 7, 4, 3); ctx.fillStyle = "#fff6dc"; ctx.fillRect(a + 7, b + 7, 2, 2); });
    if (!g.mark) return;
    const [x, y] = this.at(g, ...g.mark);
    const n = (tick >> 3) % 2;
    const e = T - 1 - n;
    for (const c of [["rgba(20,14,28,.6)", 1], ["#fff6dc", 0]]) {
      ctx.fillStyle = c[0];
      const d = c[1];
      for (const [a, b, i, j] of [[n, n, 1, 1], [e, n, -1, 1], [n, e, 1, -1], [e, e, -1, -1]]) { ctx.fillRect(x + (i > 0 ? a : a - 3) + d, y + b + d, 4, 1); ctx.fillRect(x + a + d, y + (j > 0 ? b : b - 3) + d, 1, 4); }
    }
  }

  mark(what, x, y) {
    const { ctx } = this;
    const rows = { "!": ["##", "##", "##", "##", "..", "##"], "?": ["###.", "...#", ".##.", ".#..", "....", ".#.."], z: ["###", ".#.", "###"] }[what];
    const c = { "!": "#ff5a48", "?": "#ffd35c", z: "#cfe0ff" }[what];
    const w = rows[0].length;
    for (const pass of [0, 1]) rows.forEach((r, j) => [...r].forEach((k, i) => { if (k !== "#") return; ctx.fillStyle = pass ? c : "#15101f"; if (pass) ctx.fillRect(x - (w >> 1) + i, y + j, 1, 1); else ctx.fillRect(x - (w >> 1) + i - 1, y + j - 1, 3, 3); }));
  }

  // What beating somebody gets you, over their head.
  prize(id, x, y) {
    const { ctx } = this;
    ctx.fillStyle = "#15101f"; ctx.fillRect(x - 6, y - 6, 13, 11); ctx.fillRect(x - 1, y + 5, 3, 2);
    ctx.fillStyle = "#fbf3df"; ctx.fillRect(x - 5, y - 5, 11, 9); ctx.fillRect(x, y + 4, 1, 2);
    const art = {
      cards: ["#3f6ae0", [[-3, -3, 4, 6], [1, -2, 3, 5]]], coins: ["#d9962a", [[-2, -3, 5, 6], [-3, -2, 7, 4]]], heart: ["#d8404c", [[-3, -3, 3, 3], [1, -3, 3, 3], [-3, -1, 7, 2], [-2, 1, 5, 1], [-1, 2, 3, 1]]],
      anvil: ["#5b6274", [[-4, -2, 8, 2], [-1, 0, 3, 2], [-3, 2, 7, 1]]], purge: ["#7a4fa3", [[-3, -3, 2, 2], [-1, -1, 2, 2], [1, 1, 2, 2], [1, -3, 2, 2], [-3, 1, 2, 2]]], keep: ["#c2543a", [[-3, -1, 7, 4], [-3, -3, 7, 1], [0, -3, 1, 6]]],
    }[id];
    if (!art) return;
    [ctx.fillStyle] = art;
    for (const [a, b, c, d] of art[1]) ctx.fillRect(x + a, y + b, c, d);
  }

  // Sun coming through a hole, and wherever the mirrors send it.
  beam(p, tick) {
    if (!p.sun) return;
    const { ctx } = this;
    const { tiles } = sunbeam(p);
    const a = 0.34 + Math.sin(tick / 40) * 0.04;
    ctx.fillStyle = `rgba(255,232,150,${a + 0.2})`;
    ctx.fillRect(p.sun.x * T - this.cx + 1, p.sun.y * T - this.cy + 1, T - 2, T - 2);
    for (const [x, y, d] of tiles) { const flat = d === "l" || d === "r"; ctx.fillStyle = `rgba(255,232,150,${a})`; ctx.fillRect(x * T - this.cx + (flat ? 0 : 5), y * T - this.cy + (flat ? 5 : 0), flat ? T : 6, flat ? 6 : T); }
  }

  wind(p, tick) {
    if (!p.gust || p.gust.state === "still") return;
    const { ctx, w, h } = this;
    const blow = p.gust.state === "blow";
    const n = blow ? 60 : 9;
    if (blow) { ctx.fillStyle = "rgba(232,190,120,.24)"; ctx.fillRect(0, 0, w, h); }
    for (let i = 0; i < n; i += 1) {
      const y = Math.floor(grain(i, 3) * (h + 20) + Math.sin(tick / 20 + i) * 3) - 10;
      const long = blow ? 10 + Math.floor(grain(i, 4) * 26) : 6;
      const x = Math.floor(((grain(i, 5) * 999 + tick * (blow ? 6 : 2.4) * (0.7 + grain(i, 6) * 0.6) - this.cx) % (w + 60) + w + 60) % (w + 60)) - 40;
      ctx.fillStyle = i % 3 ? "rgba(255,226,160,.75)" : "rgba(150,90,60,.5)";
      ctx.fillRect(x, y, long, 1);
    }
  }

  // Whatever's in the air. It belongs to the place and not to you.
  air(g, p, tick) {
    if (p.under || p.look === "inside") return;
    const { ctx, w, h } = this;
    const drift = (i, vx, vy, wob) => [Math.floor((((grain(i, 1) * 999 + tick * vx - this.cx + Math.sin(tick / 40 + i) * wob) % w) + w) % w), Math.floor((((grain(i, 2) * 777 + tick * vy - this.cy) % h) + h) % h)];
    if (p.road === "rain") { ctx.fillStyle = "rgba(190,214,240,.55)"; for (let i = 0; i < 70; i += 1) { const [x, y] = drift(i, -1.2, 7, 0); ctx.fillRect(x, y, 1, 5); } }
    if (p.road === "fog") for (let i = 0; i < 7; i += 1) { const [x, y] = drift(i, 0.25, 0.02, 10); ctx.fillStyle = "rgba(226,232,240,.13)"; ctx.fillRect(x - 60, y - 9, 120, 18); ctx.fillRect(x - 40, y - 15, 90, 30); }
    if (p.look === "wick" || p.look === "field") { for (let i = 0; i < 6; i += 1) { const [x, y] = drift(i, 0.35, 0.2, 14); ctx.fillStyle = "#fffbe8"; ctx.fillRect(x, y, 1, 1); } }
    if (p.hour === "night" && p.look !== "seaside") for (let i = 0; i < 9; i += 1) { const [x, y] = drift(i, 0.05, 0.02, 18); if ((tick + i * 37) % 190 < 110) { ctx.fillStyle = "#ffe98a"; ctx.fillRect(x, y, 1, 1); } }
  }

  // How far you can see: lamps, torches, sun, and whatever's in your hand.
  dark(g, p, tick) {
    const deep = p.under ? 1 : p.hour === "night" ? 0.5 : p.hour === "deep" ? 0.55 : p.hour === "dawn" ? 0.42 : 0;
    if (!deep) return;
    const { w, h, lum } = this;
    lum.fill(0);
    const light = (x, y, r, k = 1) => {
      const x0 = Math.max(0, Math.floor(x - r));
      const x1 = Math.min(w - 1, Math.ceil(x + r));
      const y0 = Math.max(0, Math.floor(y - r));
      const y1 = Math.min(h - 1, Math.ceil(y + r));
      for (let j = y0; j <= y1; j += 1) for (let i = x0; i <= x1; i += 1) { const d = Math.hypot(i - x, (j - y) * 1.1) / r; if (d < 1) { const v = Math.min(1, (1 - d) * 2.2) * k; if (v > lum[j * w + i]) lum[j * w + i] = v; } }
    };
    const flick = ((tick >> 4) % 3) * 2;
    const spot = (x, y, r, k) => light(x * T + 8 - this.cx, y * T + 4 - this.cy, r, k);
    const [hx, hy] = g.heroAt();
    const up = g.run && g.run.torch && g.run.torchUp;
    light(hx + 8 - this.cx, hy + 2 - this.cy, up ? 86 + flick : p.under ? 46 : 30, up ? 1.1 : 0.72);
    for (const o of p.things) {
      if (o.off) continue;
      if ((o.name === "torch-stand" || o.name === "lamp") && o.lit) spot(o.x, o.y, (o.name === "lamp" ? 120 : 62) + flick, 1.1);
      if (o.name === "torch") spot(o.x, o.y, 70 + flick, 1.1);
      if (o.name === "fire") spot(o.x, o.y, 70 + flick, 1.1);
      if ((o.name === "chest" || o.name === "hum-chest") && !o.open) spot(o.x, o.y, 22, 0.6);
      if (o.name === "house" || o.name === "bakery" || o.name === "stall") spot(o.x + 1, o.y + 1, 44, 0.7);
      if (o.name === "eye" || o.name === "mirror") spot(o.x, o.y, 20, 0.5);
    }
    if (p.sun) for (const [x, y] of [[p.sun.x, p.sun.y], ...sunbeam(p).tiles]) spot(x, y, 26, 0.95);
    for (const l of Object.values(p.links)) if (!l.shut) spot(l.x, l.y, 30, 0.75);
    for (const e of p.exits) if (!e.shut) spot(e.x, e.y, 40, 0.8);
    for (const o of p.people) if (!o.off) spot(o.x, o.y, o.who === "owl" ? 70 + flick : 34, o.who === "owl" ? 1.1 : 0.7);
    for (const f of p.foes) if (!f.gone && f.state !== "lurk") spot(f.x, f.y, f.lead === "torchbearer" ? 56 : 18, 0.6);
    const out = this.img.data;
    const [r, gr, b] = p.under ? [8, 8, 24] : [12, 14, 44];
    const steps = [0.94, 0.72, 0.36, 0];
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      const v = lum[i] * 3 + BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.03;
      const a = steps[Math.max(0, Math.min(3, Math.floor(v)))] * deep;
      out[i * 4] = r; out[i * 4 + 1] = gr; out[i * 4 + 2] = b; out[i * 4 + 3] = a * 255;
    }
    this.sctx.putImageData(this.img, 0, 0);
    this.ctx.drawImage(this.shade, 0, 0);
  }

  // In and out of black, in squares and not in fog.
  fade(n) {
    if (n <= 0) return;
    const { ctx, w, h } = this;
    ctx.fillStyle = "#0b0a14";
    if (n >= 16) { ctx.fillRect(0, 0, w, h); return; }
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) if (BAYER[(((y >> 2) & 3) << 2) | ((x >> 2) & 3)] < n) ctx.fillRect(x, y, 4, 4);
  }
}
