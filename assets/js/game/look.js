// The Long Road to Dawnspire: everything you can see goes through here.
// Drawings live in assets/img/game (n-*.png, with a list beside each). A name with no drawing yet gets a plain stand-in.
import { MAP, dense } from "./dense.js?v=k3";
import { enough, rest, spare, bits, ahead } from "./slack.js?v=k3";
import * as Places from "./places.js?v=k3";
import { PAINT, back } from "./backs.js?v=k3";
import { painted, hourly } from "./land.js?v=k3";
import { css as tone, dith } from "./tiles.js?v=k3";
import { flame } from "./flame.js?v=k3";

const BASE = new URL("../../img/game/", import.meta.url);
const V = "k3";
const NEW = ["n-foes", "n-bosses", "n-pals", "n-fighters", "n-busts", "n-lairs", "n-props", "n-gear", "n-icons", "n-cards", "n-scenes", "n-people"];
// How many dots there are to one of the game's units: on the map, in a fight (it depends on the screen), and close up.
const T = 16;
export const FINE = { map: MAP, wee: 2, bust: 1 };
const fine = (name) => { const f = name.split("/")[0]; return f === "wee" || f === "wee-gear" || f === "big" ? FINE.wee : f === "bust" || f === "fight" ? FINE.bust : FINE.map; };
let atlas = {}, sheets = {}, ready = null, rest_ = null;
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Frames a second and which frames, by act. One-shot acts hold their last frame.
const ONCE = { rise: 1, wind: 1, attack: 1, cast: 1, swing: 1, hurt: 1, fall: 1, trick: 1, ult: 1, split: 1, spot: 1, open: 0 };
const FPS = { idle: 5, stand: 2, walk: 8, wind: 7, attack: 12, swing: 12, cast: 10, hurt: 10, fall: 8, trick: 8, ult: 9, sleep: 2, up: 6, split: 9 };
const SIZES = { "map/landlord": [48, 48], "map/tangle": [48, 48], "map/captain": [40, 44], "map/undertow": [48, 40], "map/cat": [18, 14], "map/goose": [18, 18], "fight/landlord": [190, 170], "fight/pond-man": [320, 180], "fight/leftover": [50, 60] };

function standIn(name) {
  const [a, b] = name.split("/"), [w, h] = SIZES[name] || (a === "fight" ? [84, 110] : a === "scene" ? [80, 125] : a === "map" ? [20, 26] : a === "pic" ? (b.startsWith("card") ? [48, 34] : [9, 9]) : [16, 16]);
  return { w, h, ax: a === "pic" ? 0 : w >> 1, ay: a === "pic" ? 0 : h - 2 };
}
// ---- painting grounds, in another thread where there is one
const plan = (room) => ({ area: room.look || room.area, seed: room.seed || room.id, grid: room.kinds || room.grid, w: room.w, h: room.h, hour: room.hour || "day", weather: room.weather || "", shell: room.shell || null, garden: room.garden || null, bare: !!room.bare, hollow: !!room.hollow, cliffs: room.cliffs || null });
function laid(room, p) {
  const c = canvas(p.W, p.H); c.getContext("2d").putImageData(new ImageData(p.d, p.W, p.H), 0, 0);
  c.dots = true; // twenty-four to a square, put down as they are (land.js)
  const g = { stamp: room.stamp, c, rows: p.rows, still: p.still, glints: p.glints, flames: p.flames, pools: p.pools, blades: p.blades, bent: room.weather === "snow", W: p.W, H: p.H };
  Object.defineProperty(room, "_look", { value: g, enumerable: false, configurable: true, writable: true });
  return g;
}
const waiting = [];
let painter = null, jobs = 0;
const alone = () => { painter = false; const w = waiting.splice(0); w.forEach((j) => { Look.ground(j.room); j.ok(); }); };
function hand() {
  if (painter === null) {
    try {
      painter = new Worker(new URL("./painter.js?v=k3", import.meta.url), { type: "module" });
      painter.onmessage = ({ data: { n, g } }) => {
        const j = waiting[0];
        if (!j || j.n !== n) return;
        waiting.shift();
        if (!j.room._look || j.room._look.stamp !== j.room.stamp) { if (g) laid(j.room, g); else Look.ground(j.room); }
        j.ok();
        hand();
      };
      painter.onerror = alone;
    } catch { painter = false; }
  }
  if (!painter) { alone(); return; }
  const j = waiting[0];
  if (!j || j.sent) return;
  j.sent = true; j.n = jobs += 1;
  painter.postMessage({ n: j.n, room: plan(j.room) });
}
const tints = new Map();
// A tinted copy of a sheet (hit = red, white = white, glass = seen in a mirror, or a neckerchief colour), made once.
function tinted(sheet, how) {
  const k = sheet + how; if (tints.has(k)) return tints.get(k);
  const im = sheets[sheet], c = canvas(im.width, im.height), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
  if (how === "hit" || how === "white" || how === "dark" || how === "glass") { x.globalCompositeOperation = "source-atop"; x.globalAlpha = how === "dark" ? 0.9 : how === "hit" ? 0.86 : how === "glass" ? 0.26 : 1; x.fillStyle = how === "hit" ? "#d8404c" : how === "dark" ? "#1c1430" : how === "glass" ? "#3c6cd8" : "#fffaf0"; x.fillRect(0, 0, c.width, c.height); }
  else { const n = parseInt(how.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, D = x.getImageData(0, 0, c.width, c.height), d = D.data; for (let i = 0; i < d.length; i += 4) { if (d[i] === 217 && d[i + 1] === 89 && d[i + 2] === 76) { d[i] = r; d[i + 1] = g; d[i + 2] = b; } else if (d[i] === 168 && d[i + 1] === 58 && d[i + 2] === 66) { d[i] = r * 0.74; d[i + 1] = g * 0.68; d[i + 2] = b * 0.78; } } x.putImageData(D, 0, 0); }
  tints.set(k, c); return c;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Things that stand outside, with snow lying on them: on what faces up, thick and pale on top, thin and blue further down.
const SNOWY = /^prop\/(well$|chest$|tree|bush|fern|topiary|rock|bigrock|log|stump|haystack|fence|bramble|thorns|headstone|statue|column|arch|stall|wagon|tent|house|inn|bakery|shed|sign|cart|barrel|crate|gatehouse|nook\/(stone|log|fern|sprig|root|brush|cuts))|^nook\//;
const SNOW = ["#8ca4cc", "#b0c4e0", "#ccd6e0", "#e6e2d6"].map((c) => [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16)));
function snowSheet(sheet) {
  const k = sheet + "snow"; if (tints.has(k)) return tints.get(k);
  const im = sheets[sheet], c = canvas(im.width, im.height), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
  for (const [name, a] of Object.entries(atlas)) {
    if (a.s !== sheet || !a.q || !(SNOWY.test(name))) continue;
    const leafy = /tree|bush|fern|topiary|sprig|bramble/.test(name) && !/dead/.test(name);
    for (const [qx, qy, w, h] of a.q) {
      const D = x.getImageData(qx, qy, w, h), d = D.data, old = new Uint8ClampedArray(d), on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && old[(j * w + i) * 4 + 3] > 0, lit = (n) => (old[n] * 3 + old[n + 1] * 5 + old[n + 2] * 2) / 10;
      for (let i = 0; i < w; i += 1) for (let j = 0, run = 99; j < h; j += 1) {
        run = on(i, j) ? (on(i, j - 1) ? run + 1 : 0) : 99; if (run === 99) continue;
        const n = (j * w + i) * 4, r = old[n], g = old[n + 1], b = old[n + 2], green = leafy && Math.max(r, g) > b + 12 && lit(n) > 58, B = BAYER[((j & 3) << 2) | (i & 3)] / 16;
        // leaves: the lit ones, most of all near the top; anything else: a cap on whatever has sky above it
        let v = leafy ? (green || run < 3 ? (0.42 + Math.sin(i * 0.8 + w) * 0.045 - j / h) * 9 + (lit(n) - 84) / 30 : -1) : run && run < 5 && j < h * 0.7 ? (4.4 - run) * 0.9 : -1;
        v = Math.min(3, Math.floor(v + B)); if (v < 0) continue;
        const q = SNOW[v]; d[n] = q[0]; d[n + 1] = q[1]; d[n + 2] = q[2];
      }
      x.putImageData(D, qx, qy);
    }
  }
  tints.set(k, c); return c;
}
const coming = {};
const fetchSheet = (n) => (coming[n] ||= image(new URL(n + ".png?v=" + V, BASE)).then(async (i) => {
  // Unpacked now, while nobody's moving, and not halfway through a step. What's on the map all the time is kept unpacked.
  try { await i.decode(); } catch { /* it'll unpack when it's drawn */ }
  if (/^(people|n-people|n-gear|props|beasts2?|builds|gear|camp|court|hall)$/.test(n)) { const c = canvas(i.width, i.height); c.getContext("2d").drawImage(i, 0, 0); sheets[n] = c; } else sheets[n] = i;
}, () => {}));
// What goes on over what: shoes, then a cape, gloves, the torch, and a hat last.
const layer = (g) => (g === "slippers" ? 0 : /cloak|cape/.test(g) ? 1 : /gloves/.test(g) ? 2 : g === "torch" ? 3 : 4);
const ROW = { down: 0, up: 1, right: 2, left: 2 };

export const Look = {
  T,
  SNOWY,
  // Their white and dark copies, made before the fight and not halfway through the first hit.
  flashes(names) { const x = canvas(1, 1).getContext("2d"); for (const n of new Set(names.map((v) => atlas[v] && atlas[v].s).filter((v) => sheets[v]))) for (const how of ["white", "dark"]) x.drawImage(tinted(n, how), 0, 0, 1, 1, 0, 0, 1, 1); },
  // What the title needs, and everything else straight after it. all() is when the rest is here too.
  load() {
    return (ready ||= (async () => {
      // Each list says where its drawings are on their sheet. All are made of the picture's own dots (d: 1, see dense.js).
      const lists = await Promise.all(NEW.map((n) => fetch(new URL(n + ".json?v=" + V, BASE)).then((r) => (r.ok ? r.json() : {}), () => ({}))));
      for (const l of lists) Object.assign(atlas, l);
      const names = new Set(Object.values(atlas).filter((a) => a.k !== "b").map((a) => a.s)), soon = ["n-gear", "n-icons"].filter((n) => names.has(n));
      const first = Promise.all(soon.map(fetchSheet));
      rest_ = first.then(() => Promise.all([...names].map(fetchSheet)));
      await first;
    })());
  },
  async all() { await Look.load(); await rest_; },
  // Fight figures are big, so each comes in when it's first wanted. Ask early: Look.want(["fight/vulture", ...]) resolves when they're here.
  want: (names) => Promise.all(names.flatMap((n) => { const a = atlas[n]; return a ? [fetchSheet(a.s), ...(n.startsWith("wee/hero-") ? Object.keys(atlas).filter((g) => g.startsWith(`wee-gear/${n.slice(9)}-`)).map((g) => fetchSheet(atlas[g].s)) : [])] : []; })),
  has: (name) => !!atlas[name],
  size(name) { const a = atlas[name]; if (a && a.d) { const k = fine(name); return { w: Math.ceil(a.w / k), h: Math.ceil(a.h / k), ax: Math.round(a.ax / k), ay: Math.round(a.ay / k), d: a }; } if (a) return { w: a.w, h: a.h, ax: a.ax, ay: a.ay }; return standIn(name); },
  // How long an act runs, in ms
  long(name, act) { const a = atlas[name], r = a && a.acts && a.acts[act]; const n = r ? r[1] : { wind: 2, attack: 4, swing: 4, cast: 4, hurt: 2, fall: 4, trick: 3, ult: 4 }[act] || 4; return Math.round((n / ((r && r[2]) || FPS[act] || 8)) * 1000); },
  draw(ctx, name, x, y, o = {}) {
    x = Math.round(x); y = Math.round(y); const a = atlas[name], act = o.act || "stand", t = o.t || 0;
    if (!a) { (globalThis.__missing ||= new Set()).add(name); return stub(ctx, name, x, y, o); }
    if (a.k !== "p" && name[0] === "m" && o.dir === "right") o = { ...o, flip: !o.flip }; // creatures are drawn looking left
    let fr = 0, row = 0, flip = !!o.flip, up = 0, cut = 0;
    if (a.k === "p") {
      row = ROW[o.dir || "down"]; if (o.dir === "left") flip = !flip;
      const eight = a.f > 4, d = o.dir || "down"; // the new ones: eight frames of walking, then standing, a breath and a blink
      if (eight) {
        // The legs go by the ground covered, two squares to a round, so a foot that's down stays where it is.
        const gone = o.step ?? (d === "down" ? y - 13 : d === "up" ? 13 - y : d === "left" ? 8 - x : x - 8), u = (t + 9e6) % 4700;
        fr = act === "walk" ? (((Math.floor(gone / 4) + 1) % 8) + 8) % 8 : act === "still" ? 8 : u < 130 ? 10 : (t + 9e6) % 3200 < 1500 ? 9 : 8;
        if (act === "pace") fr = Math.floor((t / 1000) * 15) % 8;
      } else if (act === "walk") fr = Math.floor((t / 1000) * FPS.walk) % 4;
      if (act === "cheer") { const u = (t % 520) / 520; up = Math.round(Math.sin(u * Math.PI) * 5); fr = eight ? (u < 0.5 ? 4 : 8) : u < 0.5 ? 1 : 3; }
      else if (act === "startled") up = Math.round(Math.sin(Math.min(1, t / 260) * Math.PI) * 6);
      else if (act === "sit") { if (eight) { fr = 11; up = -1; } else { cut = 5; up = -4; } }
      else if (act === "hide") cut = eight ? 13 : 9; // there's room under the new ones' feet
    } else if (a.acts) {
      // The hero winds up and strikes, and gets behind their arms: both are made of the poses for casting.
      const own = a.acts.cast && a.acts.wind && (act === "swing" ? [a.acts.wind[0], a.acts.wind[1] + a.acts.cast[1]] : act === "guard" ? a.acts.wind : null);
      const r = own || a.acts[act] || a.acts[act === "stand" ? "idle" : act === "idle" ? "stand" : act === "swing" || act === "cast" ? "attack" : act === "walk" ? "stand" : "idle"] || [0, a.f];
      const k = Math.floor((t / 1000) * (r[2] || FPS[act] || 6)); fr = r[0] + (ONCE[act] ? Math.min(r[1] - 1, k) : k % r[1]);
    } else if (typeof o.frame === "number") fr = Math.min(a.f - 1, o.frame);
    else if (a.f > 1) fr = Math.floor((t / 1000) * 6) % a.f;
    if (typeof o.frame === "number") fr = a.k === "p" && a.f > 4 ? [8, 0, 8, 4][o.frame & 3] : Math.min((a.k === "p" ? 4 : a.f) - 1, o.frame);
    const put = (b, tint) => {
      if (!sheets[b.s]) { fetchSheet(b.s); return; }
      if (b.d) { // one of the new ones, dot for dot
        const n = b.k === "p" ? row * b.f + fr : fr, [qx, qy, qw, qh, ox, oy] = b.q[Math.min(n, b.q.length - 1)], im = tint === "snow" ? snowSheet(b.s) : tint ? tinted(b.s, tint) : sheets[b.s], k = fine(name), low = Math.min(qh, Math.max(0, b.h - Math.round(cut * k) - oy));
        if (low <= 0) return;
        if (ctx.stamp) ctx.stamp(im, qx, qy, qw, low, x, y - up, ox - b.ax, oy - b.ay, flip);
        else { ctx.save(); ctx.translate(x, y - up); ctx.scale((flip ? -1 : 1) / k, 1 / k); ctx.drawImage(im, qx, qy, qw, low, ox - b.ax, oy - b.ay, qw, low); ctx.restore(); }
        return;
      }
      if (b.q) { // trimmed frames
        const [qx, qy, qw, qh, ox, oy] = b.q[Math.min(fr, b.q.length - 1)], im = tint ? tinted(b.s, tint) : sheets[b.s];
        if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, qx, qy, qw, qh, ox - b.ax, y - b.ay + oy, qw, qh); ctx.restore(); }
        else ctx.drawImage(im, qx, qy, qw, qh, x - b.ax + ox, y - b.ay + oy, qw, qh);
        return;
      }
      const im = tint ? tinted(b.s, tint) : sheets[b.s], sx = b.x + fr * b.w, sy = b.y + row * b.h, h = b.h - cut;
      if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, sx, sy, b.w, h, -b.ax, y - b.ay - up, b.w, h); ctx.restore(); }
      else ctx.drawImage(im, sx, sy, b.w, h, x - b.ax, y - b.ay - up, b.w, h);
    };
    const was = ctx.globalAlpha; if (o.alpha != null) ctx.globalAlpha = was * o.alpha;
    const gear = (o.gear || []).length > 1 ? [...o.gear].sort((g, h) => layer(g) - layer(h)) : o.gear || [], pre = name.startsWith("wee/hero-") ? `wee-gear/${name.slice(9)}-` : name.startsWith("fight/") ? "fight-gear/" : a.f > 4 && atlas[`gear/${name.slice(9)}-hat`] ? `gear/${name.slice(9)}-` : "gear/", under = gear.map((g) => atlas[pre + g + "-back"]).filter(Boolean);
    for (const g of under) put(g, o.flash);
    put(a, o.flash || (o.neck && o.neck.toLowerCase() !== "#d9594c" ? o.neck.toLowerCase() : null));
    for (const g of gear) { const e = atlas[pre + g]; if (e) put(e, o.flash || (g === "cloak" && o.neck && o.neck.toLowerCase() !== "#d9594c" ? o.neck.toLowerCase() : null)); }
    ctx.globalAlpha = was;
    if (o.shine) sheen(ctx, name, x, y, { ...o, shine: 0 }, o.shine, a);
  },
  // ---- places
  // The whole map picture in the right order: floor, water, things, tall grass and people, front to back.
  // actors: [{name, x, y, act, dir, t, gear, neck, flash, alpha, up}] in map pixels. marks: drawn on the floor, under everybody.
  scene(ctx, room, t = 0, actors = [], o = {}) {
    Look.ground(room);
    const g = room._look, L = [], snow = room.weather === "snow";
    for (const b of g.still) L.push([b.y, { name: b.name, x: b.x, y: b.y, flash: snow && SNOWY.test(b.name) ? "snow" : undefined }, 0]);
    for (const q in g.rows) L.push([+q + 1, g.rows[q], 1]);
    for (const q of room.things || []) { const s = place(q); L.push([s.y, { ...q, ...s, flash: q.flash || (snow && !room.shell && SNOWY.test(q.name) ? "snow" : undefined) }, 2]); }
    for (const q of actors) L.push([q.y + (q.z || 0), q, 3]);
    L.sort((a, b) => a[0] - b[0]);
    const { top = -1e4, end = 1e4 } = o, new_ = [], sheet = standing(g, L, new_), live = shadows(ctx, room, L, o, top, end, new_);
    g.low ||= room.low ? room.low().map((q) => fixed(q, 3)).filter(Boolean) : [];
    if (new_.length || !g.full) whole(g, room, new_);
    if (ahead() && g.glints.length) bits(g.drying ||= wet(g));
    const own = ctx.own, W = ctx.canvas.width, H = ctx.canvas.height, [ox, oy] = ctx.at(0, 0);
    // What stands still is already on the ground's picture. Whatever happens on the floor says which bits it touched, and there the standing things go back on top.
    const cw = Math.ceil(W / CELL), ch = Math.ceil(H / CELL); if (!spots || spots.length !== cw * ch) spots = new Uint8Array(cw * ch); spots.fill(0);
    ctx.watch((l, u, r, d) => { const a = Math.max(0, Math.floor(l / CELL)), c = Math.min(cw - 1, Math.floor((r - 1) / CELL)), e = Math.min(ch - 1, Math.floor((d - 1) / CELL)); for (let y = Math.max(0, Math.floor(u / CELL)); y <= e; y += 1) for (let x = a; x <= c; x += 1) spots[y * cw + x] = 1; });
    try { Look.ground(ctx, room, t, o); if (o.floor) o.floor(ctx); live(); } finally { ctx.watch(null); }
    for (let y = 0; y < ch; y += 1) for (let x = 0, from = -1; x <= cw; x += 1) {
      const on = x < cw && spots[y * cw + x] && busy(g.stands, x * CELL - ox, y * CELL - oy); if (on && from < 0) from = x;
      if (!on && from >= 0) { bit(own, sheet, from * CELL - ox + EDGE[0], y * CELL - oy + EDGE[1], from * CELL, y * CELL, Math.min(W, x * CELL) - from * CELL, Math.min(H, (y + 1) * CELL) - y * CELL); from = -1; }
    }
    // Whoever moves goes over it, and then whatever's in front of them again, just where they are.
    const over = [];
    for (const e of L) {
      const [at, q, k, s] = e;
      const foot = k === 3 ? q.y : at; // steps sort far under everything, and still stand where they stand
      if (Math.max(at, foot) < top - 24 || Math.min(at, foot) > end + 120) continue; // nowhere near the screen
      if (s) { for (const box of over) laying(ctx, s, box); continue; }
      rest();
      let l = 1e9, r = -1e9, u = 1e9, d = -1e9; ctx.watch((a, b, c, e2) => { if (a < l) l = a; if (c > r) r = c; if (b < u) u = b; if (e2 > d) d = e2; });
      if (k === 1) blades(ctx, q, g, t);
      else if (k === 2) thing(ctx, q, t);
      else if (q.paint) q.paint(ctx, q.x, q.y, t); else Look.draw(ctx, q.name, q.x, q.y - (q.up || 0), q);
      ctx.watch(null); if (r > 0 && d > 0 && l < W && u < H) join(over, [Math.max(0, l), Math.max(0, u), Math.min(W, r), Math.min(H, d)]);
    }
    enough();
    Look.light(ctx, room, t, o.lights || []);
  },
  ground(ctx, room, t = 0, { top = -1e4, end = 1e4 } = {}) {
    if (ctx && ctx.kinds) { room = ctx; t = room || 0; ctx = null; }
    let g = room._look;
    if (!g || g.stamp !== room.stamp) g = laid(room, painted(plan(room)));
    if (!ctx) return g.c;
    const wet = g.glints.length ? shine(ctx, g, t) : []; // light sliding over the water, in whole dots
    { const [ox, oy] = ctx.at(0, 0), im = g.full || g.c, W = ctx.canvas.width, H = ctx.canvas.height, x = Math.max(0, ox), y = Math.max(0, oy), w = Math.min(W, ox + im.width) - x, h = Math.min(H, oy + im.height) - y; if (w > 0 && h > 0) ctx.quietly(() => ctx.own.drawImage(im, x - ox, y - oy, w, h, x, y, w, h)); }
    if (g.flames) for (const [x, y] of g.flames) if (y > top - 30 && y < end + 30) flame(ctx, x, y, t + x * 31, 1);
    const own = ctx.own; let was = -1; for (const [k, x, y, w, h] of wet) { if (k !== was) ctx.fillStyle = g.shine[was = k]; own.fillRect(x, y, w, h); }
    return g.c;
  },
  // Have a room's ground painted without holding anything up. Says when it's there.
  // now: somebody's waiting for this one.
  prepare(room, now = false) {
    if (room._look && room._look.stamp === room.stamp) return Promise.resolve();
    const had = waiting.find((j) => j.room === room);
    if (had) { if (now && !had.sent) { waiting.splice(waiting.indexOf(had), 1); waiting.splice(waiting[0] && waiting[0].sent ? 1 : 0, 0, had); } return had.done; }
    const job = { room, sent: false };
    job.done = new Promise((r) => { job.ok = r; });
    if (now) waiting.splice(waiting[0] && waiting[0].sent ? 1 : 0, 0, job); else waiting.push(job);
    hand();
    return job.done;
  },
  // Whoever paints the grounds, up and ready before there's one to paint.
  wake() { if (painter === null) hand(); },
  // Nobody's going back there: give the memory back now, not when somebody gets round to it.
  forget(room) {
    if (!room) return;
    const k = waiting.findIndex((j) => j.room === room && !j.sent);
    if (k >= 0) waiting.splice(k, 1)[0].ok();
    const g = room._look;
    if (!g) return;
    for (const c of [g.c, g.full, g.stands && g.stands.c, g.raising && g.raising.c, g.putting && g.putting.F]) if (c) { c.width = 0; c.height = 0; }
    room._look = null;
  },
  // Things in front of people when you sort yourself. scene() already does it.
  over() {},
  // The hour, and pools of light. lights: [{x, y, r, c}]
  light(ctx, room, t, lights) {
    const H = HOURS[room.hour || "day"], dark = room.dark; if (!H && !dark) return; const g = room._look, [ox, oy] = ctx.at(0, 0), W = ctx.canvas.width, h = ctx.canvas.height;
    const all = around(room, lights).map((l) => ({ ...l, X: Math.round(l.x * MAP) + ox, Y: Math.round(l.y * MAP) + oy, R: l.r * MAP })).filter((l) => l.X > -l.R * 1.2 && l.X < W + l.R * 1.2 && l.Y > -l.R * 1.2 && l.Y < h + l.R * 1.2);
    const own = ctx.own, put = (im, l) => own.drawImage(im, l.X - (im.width >> 1), l.Y - (im.height >> 1)); void g;
    if (H) { // The hour's colour over everything, except round a big fire, where it's warm instead.
      const hot = all.filter((l) => l.k);
      own.save(); ctx.globalCompositeOperation = "multiply"; 
      if (!hot.length) { ctx.fillStyle = H; own.fillRect(0, 0, W, h); } else {
        const x = veil(0, W, h); x.globalCompositeOperation = "source-over"; x.fillStyle = H; x.fillRect(0, 0, W, h);
        for (const l of hot) for (const [r, c] of l.own ? [[1.15, "#8c84b8"], [0.86, "#b8a8b8"], [0.6, "#e8dcd4"]] : l.soft ? [[1.15, "#a090ac"], [0.86, "#c8a89c"], [0.55, "#f4d0a8"]] : [[1.15, "#b0889c"], [0.86, "#d89880"], [0.5, "#ffb88c"]]) { const p = pool(Math.round(l.R * r + Math.sin(t / 170 + l.x)), c); x.drawImage(p, l.X - (p.width >> 1), l.Y - (p.height >> 1)); }
        own.drawImage(x.canvas, 0, 0);
      }
      own.restore();
    }
    if (dark) { // Four steps of it, and the check between: near a lamp you see everything, further off less and less. Where no lamp reaches it's plain dark, and goes straight on.
      const x = veil(1, W, h), D = "rgba(12,12,36," + (dark === true ? 0.88 : dark) + ")", B = 64, nw = Math.ceil(W / B), some = all.map((l) => [l, pool(Math.round(l.R * 1.18 + Math.sin(t / 160 + l.x) * 1.6), "dark")]), runs = [];
      for (let y = 0; y < h; y += B) { const near = new Uint8Array(nw); for (const [l, p] of some) { const u = l.Y - (p.height >> 1), k = l.X - (p.width >> 1); if (u < y + B && u + p.height > y) for (let i = Math.max(0, Math.floor(k / B)), e = Math.min(nw - 1, Math.floor((k + p.width - 1) / B)); i <= e; i += 1) near[i] = 1; }
        for (let i = 1, from = 0; i <= nw; i += 1) if (i === nw || near[i] !== near[from]) { runs.push([near[from], from * B, y, Math.min(W, i * B) - from * B, Math.min(h, y + B) - y]); from = i; } }
      ctx.fillStyle = x.fillStyle = D; x.globalCompositeOperation = "source-over"; for (const [on, i, j, w, v] of runs) if (on) { x.clearRect(i, j, w, v); x.fillRect(i, j, w, v); } else own.fillRect(i, j, w, v);
      x.globalCompositeOperation = "destination-out"; for (const [l, p] of some) x.drawImage(p, l.X - (p.width >> 1), l.Y - (p.height >> 1));
      for (const [on, i, j, w, v] of runs) if (on) own.drawImage(x.canvas, i, j, w, v, i, j, w, v);
    }
    // A flame's own colour on whatever it lights, over stone as blue as you like.
    if (!H && all.some((l) => l.warm)) { own.save(); ctx.globalCompositeOperation = "multiply"; for (const l of all) if (l.warm) for (const [r, c] of [[1.05, "#f4e0d4"], [0.7, "#ffe6c4"]]) put(pool(Math.round(l.R * r + Math.sin(t / 170 + l.x)), c), l); own.restore(); }
    own.save(); ctx.globalCompositeOperation = "lighter"; for (const l of all) if (!l.own && (!l.c || l.r > 60 || l.k)) put(pool(Math.round(l.R * 0.9 + Math.sin(t / 170 + l.x) * 1.4), (l.c || "rgba(255,176,84,A)").replace("A", l.soft ? 0.05 : l.k || l.warm ? 0.1 : l.r > 64 ? 0.17 : 0.15)), l);
      for (const l of all) if (l.c && l.r > 64 && !l.k) put(pool(Math.round(l.R * 0.55 + Math.sin(t / 230) * 1.2), l.c.replace("A", 0.1)), l); // nearest the lantern it's warmest
      own.restore();
  },
  // Every size of pool a room's lamps go through as they flicker, painted ahead of time.
  kindle(room, lights) {
    const H = HOURS[room.hour || "day"], dark = room.dark; if (!H && !dark) return;
    const all = (r, by, c) => { for (let k = Math.round(r - by); k <= Math.round(r + by); k += 1) if (!pools.has(`${k}${c}`)) { spare(); pool(k, c); } };
    for (const l of around(room, lights)) { const R = l.r * MAP;
      if (H && l.k) { all(R * 1.15, 1, "#b0889c"); all(R * 0.86, 1, "#d89880"); all(R * 0.5, 1, "#ffb88c"); }
      if (dark) all(R * 1.18, 1.6, "dark");
      if (!l.c || l.r > 60 || l.k) all(R * 0.9, 1.4, (l.c || "rgba(255,176,84,A)").replace("A", l.k ? 0.1 : l.r > 64 ? 0.17 : 0.15));
      if (l.c && l.r > 64 && !l.k) all(R * 0.55, 1.2, l.c.replace("A", 0.1)); }
  },
  // Backdrops for fights and scenes, painted at the size asked for (backs.js).
  // o: { w, h, floor } is the window, and where the ground should start in it.
  back(ctx, name, t = 0, o = {}) { const w = o.w || 320, h = o.h || 180, n = Look.backs[name] ? name : "wick"; const f = Look.backs[n]; if (f) f(ctx, t, { floor: Math.round(h * 0.62), ...o, w, h }); },
  backs: {},
  // The title picture, painted at whatever size it's given (places.js). o: { w, h, logo, hero }.
  title(ctx, t = 0, o = {}) { Places.title(ctx, t, { w: 480, h: 320, ...o, logo: o.logo ? bigPic("logo") : null }); },
  titlePlan: Places.titlePlan,
  pic(ctx, name, x, y, o = {}) { const a = atlas[name]; if (a && a.d) { const [qx, qy, qw, qh, ox, oy] = a.q[o.frame || 0], im = sheets[a.s]; if (ctx.stamp) ctx.stamp(im, qx, qy, qw, qh, x, y, ox, oy); else ctx.drawImage(im, qx, qy, qw, qh, x + ox, y + oy, qw, qh); return true; } if (a) { ctx.drawImage(sheets[a.s], a.x + (o.frame || 0) * a.w, a.y, a.w, a.h, x, y, a.w, a.h); return true; } const s = standIn(name); let n = 0; for (const c of name) n = (n * 31 + c.charCodeAt(0)) % 360; ctx.fillStyle = `hsl(${n} 35% 42%)`; ctx.fillRect(x, y, s.w, s.h); ctx.fillStyle = `hsl(${n} 45% 62%)`; ctx.fillRect(x + (s.w >> 2), y + (s.h >> 2), s.w >> 1, s.h >> 1); return false; },
};
// The shine: a band of light crossing a thing from the lower left to the upper right, only where the thing is.
let cloth = null;
function sheen(ctx, name, x, y, o, u, a) {
  const w = Math.min(96, a.w + 8), h = Math.min(96, a.h + 8), c = (cloth ||= canvas(96, 96)), k = c.getContext("2d");
  k.globalCompositeOperation = "source-over"; k.clearRect(0, 0, 96, 96);
  Look.draw(k, name, a.ax + 4, a.ay + 4, o);
  k.globalCompositeOperation = "source-atop";
  const at = Math.round(-6 + u * (w + h + 8));
  for (let j = 0; j < h; j += 1) { k.fillStyle = "#fffbe4"; k.fillRect(at - h + j, j, 4, 1); k.fillStyle = "rgba(255,246,200,.75)"; k.fillRect(at - h + j + 6, j, 1, 1); }
  k.globalCompositeOperation = "destination-in"; k.fillStyle = "#000"; k.beginPath(); for (let j = 0; j < h; j += 1) k.rect(at - h + j, j, 7, 1); k.fill();
  ctx.drawImage(c, 0, 0, w, h, x - a.ax - 4, y - a.ay - 4, w, h);
  if (u > 0.72) { const q = u < 0.86 ? 2 : 1, sx = a.k === "p" ? x + 8 : x - a.ax + a.w - 2, sy = a.k === "p" ? y - 27 : y - a.ay + 1; ctx.fillStyle = "#fffef0"; ctx.fillRect(sx - q, sy, q * 2 + 1, 1); ctx.fillRect(sx, sy - q, 1, q * 2 + 1); }
}
const LATE = new Set(["night", "deep", "gloom", "dawn"]);
const HOURS = { day: null, sunset: "#ffe6d0", night: "#7c88cc", gloom: "#a2aee4", deep: "#5c64a8", dawn: "#d8b4d0" };
const GLOW = { "prop/bonfire": { act: "lit", up: 10, r: 92, k: 0.17 }, "prop/lamp": { act: "lit", up: 16, r: 44 }, "prop/fire": { up: 5, r: 40 }, "prop/torch": { up: 18, r: 40 }, "prop/torch-stand": { act: "lit", up: 12, r: 40 }, "prop/candle": { act: "lit", up: 8, r: 28 }, "prop/brazier": { act: "lit", up: 10, r: 46 } };
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
// Everything that gives light in a room, the lamps in it as well as what you've been told of.
function around(room, lights) {
  const all = [...lights];
  for (const q of room.things || []) { const e = GLOW[q.name]; if (e && (!e.act || (q.act || "lit") === e.act)) { const s = place(q); all.push({ x: s.x, y: s.y - e.up, r: e.r, c: e.c, k: e.k }); } else if (LATE.has(room.hour) && !room.dark && /^prop\/(wagon|house|bakery|inn)/.test(q.name)) { const s = place(q); all.push({ x: s.x, y: s.y - 2, r: 46, c: "rgba(255,150,84,A)", k: 0.12 }); } } // somebody's in, and there's a lamp lit
  if (room._look && room._look.flames) for (const [x, y] of room._look.flames) all.push({ x, y: y + 6, r: 40, c: "rgba(255,176,84,A)" });
  return all;
}
// Sheets the size of the window, kept for the light and the shade.
const veils = [];
function veil(n, W, h) { let v = veils[n]; if (!v || v.canvas.width !== W || v.canvas.height !== h) v = veils[n] = canvas(W, h).getContext("2d"); return v; }
// A pool of light in dots: whole in the middle, thinning out through the check. "dark" is what a lamp takes off the dark, a step at a time.
const pools = new Map();
function pool(r, c) {
  const k = `${r}${c}`; if (pools.has(k)) return pools.get(k); if (pools.size > 140) pools.clear();
  const n = r * 2 + 2, m = canvas(n, n), x = m.getContext("2d"), I = x.createImageData(n, n), d = I.data, step = c === "dark" ? [0, 0.34, 0.66, 1] : null, q = step ? null : /^#/.test(c) ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1] : c.match(/[\d.]+/g).map(Number);
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) {
    const v = 1 - Math.hypot(i - r - 0.5, (j - r - 0.5) * 1.12) / r, o = (j * n + i) * 4; if (v <= 0) continue;
    if (step) { const f = Math.min(3, v * 5.4), a = Math.floor(f); d[o + 3] = Math.round(step[Math.min(3, a + (f - a > dith(i, j) ? 1 : 0))] * 255); }
    else if (v * (q[3] === 1 ? 2.3 : 1.5) > dith(i, j)) { d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = Math.round(q[3] * 255); }
  }
  x.putImageData(I, 0, 0); pools.set(k, m); return m;
}
// ---- What everything throws on the ground, away from the light: long at dusk, short at noon, soft in the rain. All of it goes on one sheet first, so two that cross don't make it darker.
const thrown = new Map();
const FLAT = /fountain|arch|nook\/cuts|nook\/mesa|plate|puddle|sandheap|ladder|roll|raft|boat|flags|chime|curtain|window|banner|washing|steps|buried|float|torch$|door|gate|bird|lobster|pebble|flower|shell|cave|waterfall|thorn|peek|parcel/;
function shape(b, n, kx, ky, flip, key) { // the outline of a drawing, leant over and laid down
  if (thrown.has(key)) return thrown.get(key); spare();
  if (thrown.size > 420) thrown.clear();
  const im = sheets[b.s], [qx, qy, qw, qh, ox, oy] = b.d ? b.q[Math.min(n, b.q.length - 1)] : [b.x + n * b.w, b.y, b.w, b.h, 0, 0], k = b.d ? 1 : MAP;
  const w = Math.round(qw * k), h = Math.round(qh * k);
  const s = canvas(w, h), y = s.getContext("2d", { willReadFrequently: true }); y.imageSmoothingEnabled = false; if (flip) { y.translate(w, 0); y.scale(-1, 1); } y.drawImage(im, qx, qy, qw, qh, 0, 0, w, h);
  const a = y.getImageData(0, 0, w, h).data, on = (i, r) => a[(r * w + i) * 4 + 3] > 100, stood = Math.round((b.ay - oy) * k);
  // It starts at the lowest dot they've got, two dots up into their boots, with the dark close under whatever touches the ground.
  let foot = h - 1; for (let n0 = 0; foot > 0; foot -= 1) { n0 = 0; for (let i = 0; i < w; i += 1) if (on(i, foot)) n0 += 1; if (n0 > 1) break; } foot += 1;
  let l = w, r1 = -1; for (let r = Math.max(0, foot - 7); r < foot; r += 1) for (let i = 0; i < w; i += 1) if (on(i, r)) { if (i < l) l = i; if (i > r1) r1 = i; }
  const tall = Math.max(1, foot), PRE = 7, deep = PRE + Math.ceil(tall * ky) + 1, side = Math.ceil(tall * Math.abs(kx)), W = w + side, m = canvas(W, deep), x = m.getContext("2d", { willReadFrequently: true });
  const I = x.createImageData(W, deep), d = I.data, dot = (i, j) => { if (i < 0 || i >= W || j < 0 || j >= deep) return; const o = (j * W + i) * 4; d[o] = 20; d[o + 1] = 26; d[o + 2] = 56; d[o + 3] = 255; };
  for (let j = PRE - 3; j < deep; j += 1) { const t = Math.min(tall, (j - PRE + 3) / ky), r = foot - Math.max(1, Math.round(t)); if (r < 0 || r >= h) continue; const off = Math.round(t * kx) + (kx < 0 ? side : 0); for (let i = 0; i < w; i += 1) if (on(i, r) && 1.7 - (t / tall) * 1.25 > dith(i + off, j)) dot(i + off, j); }
  if (r1 - l < 90) { const cx = (l + r1) / 2 + (kx < 0 ? side : 0), rx = (r1 - l) / 2 + 1.5, ry = Math.max(2.2, Math.min(5, rx * 0.26)); for (let j = 0; j < deep; j += 1) for (let i = Math.floor(cx - rx); i <= cx + rx; i += 1) { const q = Math.hypot((i - cx) / rx, (j - PRE + 1.5) / ry); if (q < 1 && (1 - q) * 3.2 > dith(i, j)) dot(i, j); } }
  x.putImageData(I, 0, 0);
  const ax = Math.round(b.ax * k), left = flip ? -(w - 1 - (ax - Math.round(ox * k))) : Math.round(ox * k) - ax, out = { m, dx: left - (kx < 0 ? side : 0), dy: foot - stood - PRE }; thrown.set(key, out); return out;
}
function shadows(ctx, room, L, o, top, end, news) {
  const H = hourly(room.hour, room.weather), q = room.shell, dark = room.dark > 0.3, lamps = dark || q ? around(room, o.lights || []) : null, own = ctx.own, h = ctx.canvas.height, W = ctx.canvas.width, [ox, oy] = ctx.at(0, 0), g = room._look;
  const deep = dark ? 0.4 : { night: 0.3, gloom: 0.28, deep: 0.3 }[room.hour] || (["rain", "fog", "snow"].includes(room.weather) ? 0.2 : 0.34);
  // What stays put is cast once, on the ground's own picture, and again only when something's changed. Whoever moves is cast as they go.
  const live = [], was = g.casts || [], set = []; let i = 0, odd = false;
  for (const [at, q, k] of L) {
    if (k < 2 || !q.name || (k === 3 && q.up > 20) || (q.z || 0) < -10 || flat(q.name) || q.grounded) continue;
    const b = atlas[q.name]; if (!b || !sheets[b.s] || (b.k === "p" && !b.d)) continue;
    const stays = k === 2 || q.name.startsWith("prop/"); if (!stays && (at < top - 60 || at > end + 60)) continue;
    let kx = H.x * 0.8 * H.long, ky = 0.2 + H.y * 0.35;
    if (lamps) { let near = null, best = 1e9; for (const l of lamps) { if (stays && l.r < 30) continue; const e = Math.hypot(l.x - q.x, (l.y - q.y) * 1.3); if (e < best && e < l.r * 1.9) { best = e; near = l; } } kx = near ? Math.max(-0.75, Math.min(0.75, (q.x - near.x) / 40)) : room.shell ? 0.3 : 0; ky = 0.24; kx = Math.round(kx * 4) / 4; }
    if (!stays) { live.push([b, q, kx, ky]); continue; }
    const c = was[i], x = Math.round(q.x), y = Math.round(q.y), f = !!q.flip; if (c && c.name === q.name && c.x === x && c.y === y && c.kx === kx && c.flip === f) set.push(c); else { set.push({ name: q.name, x, y, kx, flip: f, b, q, ky }); odd = true; } i += 1;
  }
  const cast = ([b, q, kx, ky], put) => {
    let n = 0; if (b.k === "p") { const d = q.dir || "down"; n = ROW[d] * b.f + (b.f > 4 ? (q.act === "walk" ? (((Math.floor((q.step ?? (d === "down" ? q.y - 13 : d === "up" ? 13 - q.y : d === "left" ? 8 - q.x : q.x - 8)) / 4) + 1) % 8) + 8) % 8 : 8) : 0); }
    const flip = !!q.flip !== (q.dir === "left"), e = shape(b, n, kx, ky, flip, `${q.name}${n}${flip ? 1 : 0}${kx.toFixed(2)}${ky.toFixed(2)}`); put(e.m, Math.round(Math.round(q.x) * MAP) + e.dx, Math.round(Math.round(q.y) * MAP) + e.dy);
  };
  if (odd || set.length !== was.length || g.deep !== deep) {
    for (const c of set) if (!c.m) cast([c.b, c.q, c.kx, c.ky], (m, X, Y) => { Object.assign(c, { m, X, Y, q: null }); }); rest(); // each one worked out first, a few at a go if it's ahead of time
    if (!g.casts || g.deep !== deep) news.push(ALL); else { const key = (c) => `${c.name},${c.x},${c.y},${c.kx},${c.flip}`, old = new Map(was.map((c) => [key(c), c])), out = (c) => news.push([c.X, c.Y, c.X + c.m.width, c.Y + c.m.height]); for (const c of set) if (!old.delete(key(c))) out(c); for (const c of old.values()) out(c); }
    g.casts = set; g.deep = deep;
  }
  return () => {
    if (!live.length) return; own.save(); ctx.globalAlpha = deep;
    for (const s of live) cast(s, (m, X, Y) => { if (X + ox < W && X + ox + m.width > 0 && Y + oy < h && Y + oy + m.height > 0) own.drawImage(m, X + ox, Y + oy); });
    own.restore();
  };
}
const flats = new Map(), flat = (n) => { let f = flats.get(n); if (f === undefined) flats.set(n, f = FLAT.test(n)); return f; };
// A sheet to put shade together on: one for everywhere, and as big as the biggest room so far.
let ash = null;
function soft(w, h, l, u, i, j) { if (!ash || ash.canvas.width < w || ash.canvas.height < h) ash = canvas(Math.max(w, ash ? ash.canvas.width : 0), Math.max(h, ash ? ash.canvas.height : 0)).getContext("2d"); ash.clearRect(l, u, i, j); return ash; }
function disc(x, cx, cy, r) { cx = Math.round(cx); cy = Math.round(cy); for (let y = -Math.floor(r); y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); x.fillRect(cx - w, cy + y, w * 2, 1); } }
// Each bit of light on the water is put on the ground's own picture, and touched again only when it grows or shrinks. One that's under somebody's shade or feet is drawn as it goes.
let round = 0;
function shine(ctx, g, t) {
  round += 1;
  const out = [], [ox, oy] = ctx.at(0, 0), W = ctx.canvas.width, H = ctx.canvas.height, c = (g.shine ||= ["sea:11", "sea:12"].map(tone)), F = g.full && g.fx;
  const lines = sparks(g), clear = (e) => clears(g, e);
  let l = 0, r = lines.length; { const u = -oy - 3; while (l < r) { const m = (l + r) >> 1; if (lines[m].u < u) l = m + 1; else r = m; } } const now = t / 900, new_ = [];
  for (; l < lines.length; l += 1) {
    const e = lines[l], { x, u, d } = e; if (u + oy >= H) break; if (e.free && e.by.every((q) => q.free) && ((round + l) & 3) && !globalThis.__exact) continue; // a quarter of them at a time: nobody sees a glint grow three frames late
    const s = Math.sin(now + e.ph), n = s > 0.35 ? Math.round((s - 0.2) * 6) : 0, i = Math.round((x - n) * MAP), j = Math.round((x + n) * MAP), k = !n ? -1 : s > 0.9 ? 1 : 0;
    if (F && clear(e) && e.by.every(clear)) { if (e.k !== k || (k >= 0 && (e.i !== i || e.j !== j))) { new_.push(e, k < 0 ? e.i : e.k < 0 ? i : Math.min(i, e.i), k < 0 ? e.j : e.k < 0 ? j : Math.max(j, e.j)); e.i = i; e.j = j; e.k = k; } continue; }
    if (k < 0 || j + ox <= 0 || i + ox >= W) continue; out.push([k, i + ox, u + oy, j - i, d - u]);
  }
  // Only the dots between how it was and how it is now, with whichever of the others reach in there.
  let had = -1; for (let n = 0; n < new_.length; n += 3) { const e = new_[n], a = new_[n + 1], w = new_[n + 2] - a; F.own.drawImage(g.c, a, e.u, w, e.d - e.u, a, e.u, w, e.d - e.u); for (const q of e.by) { if (q.k < 0) continue; const i = Math.max(a, q.i), j = Math.min(a + w, q.j), u = Math.max(e.u, q.u), d = Math.min(e.d, q.d); if (i < j && u < d) { if (q.k !== had) F.fillStyle = c[had = q.k]; F.own.fillRect(i, u, j - i, d - u); } } }
  return out;
}
const sparks = (g) => (g.sparks ||= beside([...g.glints].sort((a, b) => a[1] - b[1]).map(([x, y, ph]) => ({ x, u: Math.round(y * MAP), d: Math.round((y + 1) * MAP), ph: ph + x * 0.05, i: 0, j: 0, k: -1, free: null, by: null })))), clears = (g, e) => (e.free ??= free(g, Math.round((e.x - 5) * MAP), e.u, Math.round((e.x + 5) * MAP), e.d));
function* wet(g) { sparks(g); yield; let n = 0; for (const e of g.sparks) { clears(g, e); if ((n += 1) % 300 === 0) yield; } }
// For each, everybody that could ever touch it, itself among them, in the order they're drawn.
function beside(L) { L.forEach((e, n) => { e.by = [e]; for (let m = n - 1; m >= 0 && L[m].d > e.u; m -= 1) if (Math.abs(L[m].x - e.x) < 10.7) e.by.unshift(L[m]); for (let m = n + 1; m < L.length && L[m].u < e.d; m += 1) if (Math.abs(L[m].x - e.x) < 10.7) e.by.push(L[m]); }); return L; }
// Two boxes that nearly make one are one: whatever's in front gets put back once and not twice.
function join(all, b) {
  const size = (q) => (q[2] - q[0]) * (q[3] - q[1]);
  for (let i = 0; i < all.length; i += 1) { const a = all[i], c = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; if (size(c) <= (size(a) + size(b)) * 1.1) { all.splice(i, 1); join(all, c); return; } }
  all.push(b);
}
const hits = (b, l, u, r, d) => b[0] < r && b[2] > l && b[1] < d && b[3] > u;
function free(g, l, u, r, d) { // nothing standing there, and nobody's shade
  if (l < 0 || r > g.W) return false;
  for (const c of g.casts || []) if (hits([c.X, c.Y, c.X + c.m.width, c.Y + c.m.height], l, u, r, d)) return false;
  for (const s of g.low || []) { const f = frameOf(s), X = Math.round(s.x * MAP), Y = Math.round(s.y * MAP), a = s.flip ? X - f[5] - f[3] : X + f[5]; if (hits([a, Y + f[6], a + f[3], Y + f[6] + f[4]], l, u, r, d)) return false; }
  for (const s of g.stands ? g.stands.list : []) { s.b ||= spread(g.stands.x, s); if (hits(s.b, l + EDGE[0], u + EDGE[1], r + EDGE[0], d + EDGE[1])) return false; }
  return true;
}
// ---- What stands still in a room, all of it on one sheet, painted once. When something on it changes, only that bit's painted again.
const EDGE = [96, 220]; // room round the outside for what sticks out: dots at the sides, dots above
// The one picture of a thing that isn't moving, or nothing if it is: { s, q, X, Y, flip } on the sheet.
function fixed(q, k) {
  if (k === 1) return null;
  if (q.pic) return { im: q.pic, x: q.x, y: q.top, flip: false, key: q.key };
  if (q.paint || q.moves || q.shine !== undefined || q.alpha != null || q.gear) return null;
  let n = q.name, fr = q.frame; if (k === 2) { n = alias(q); fr = ACTS[n] ? ACTS[n][q.act] ?? 0 : undefined; if (n === "prop/flower") n = "prop/flower-white"; }
  if (!(n[0] === "p" || n[0] === "n")) return null;
  const a = atlas[n]; if (!a || !a.d || a.k === "p" || !sheets[a.s] || (typeof fr !== "number" && (a.acts || a.f > 1) && k !== 0)) return null;
  if (q.act === "startled" || q.act === "cheer") return null;
  const f = Math.min(a.q.length - 1, Math.max(0, k === 0 && typeof fr !== "number" ? (a.acts ? -1 : 0) : fr || 0)); if (f < 0) return null;
  return { a, f: typeof fr === "number" ? Math.min(a.f - 1, fr) : f, tint: q.flash || "", x: Math.round(q.x), y: Math.round(q.y - (k === 3 ? q.up || 0 : 0)), flip: !!q.flip, key: n };
}
const same = (p, q) => p.key === q.key && p.x === q.x && p.y === q.y && p.f === q.f && p.flip === q.flip && p.tint === q.tint && p.im === q.im;
const frameOf = (s) => { if (s.im) { const c = s.im(); return [c, 0, 0, c.width, c.height, 0, 0]; } const { a } = s, [x, y, w, h, ox, oy] = a.q[Math.min(s.f, a.q.length - 1)]; return [s.tint === "snow" ? snowSheet(a.s) : s.tint ? tinted(a.s, s.tint) : sheets[a.s], x, y, w, h, ox - a.ax, oy - a.ay]; };
function laying(ctx, s, box) { const [im, x, y, w, h, ox, oy] = frameOf(s); if (box) ctx.stampIn(im, x, y, w, h, s.x, s.y, ox, oy, s.flip, box); else ctx.stamp(im, x, y, w, h, s.x, s.y, ox, oy, s.flip); }
// Where it falls on the sheet, or on the screen: left, top, right, bottom.
function spread(ctx, s) { const [, , , w, h, ox, oy] = frameOf(s), [X, Y] = ctx.at(s.x, s.y), l = s.flip ? X - ox - w : X + ox; return [l, Y + oy, l + w, Y + oy + h]; }
function standing(g, L, news_) {
  let now = g.stands, i = 0, odd = 0; const old = now ? now.list : null, news = [];
  for (const e of L) {
    const s = fixed(e[1], e[2]); if (!s) continue;
    if (old && i < old.length && same(old[i], s)) { e[3] = old[i]; i += 1; } else { news.push([e, s]); odd += 1; }
  }
  if (now && !odd && i === old.length) return now.c;
  if (now) now.map = null;
  // Something's new, or gone. What has only just turned up might be on its way somewhere, so it's drawn by itself until it has stood still for a moment.
  if (now) {
    const left = new Map(); for (const s of old) { const k = `${s.key},${s.x},${s.y},${s.f},${s.flip},${s.tint}`; left.set(k, s); }
    const young = now.young, next = new Map(), dirty = [], fresh = [];
    for (const e of L) if (e[3]) e[3] = null;
    const list = [];
    for (const e of L) {
      const s = fixed(e[1], e[2]); if (!s) continue; const k = `${s.key},${s.x},${s.y},${s.f},${s.flip},${s.tint}`, was = left.get(k);
      if (was) { left.delete(k); e[3] = was; list.push(was); continue; }
      const n = (young.get(k) || 0) + 1; if (n < 8 && odd < 40 && !e[1].pic) { next.set(k, n); continue; }
      e[3] = s; list.push(s); fresh.push(s);
    }
    now.young = next;
    if (!left.size && !fresh.length) { now.list = list; return now.c; }
    dirty.push(...left.values(), ...fresh); now.list = list;
    if (dirty.length < 14) {
      const x = now.x; for (const d of dirty) { const b = (d.b ||= spread(x, d)); x.own.clearRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); for (const s of list) laying(x, s, b); news_.push([b[0] - EDGE[0], b[1] - EDGE[1], b[2] - EDGE[0], b[3] - EDGE[1]]); }
      return now.c;
    }
  } else { for (const [e, s] of news) e[3] = s; now = { list: news.map((n) => n[1]), young: new Map() }; for (const s of now.list) { rest(); frameOf(s); } const up = g.raising; if (up && up.list.length === now.list.length && up.list.every((s, n) => same(s, now.list[n]))) { now = up; let n = 0; for (const e of L) if (e[3]) e[3] = up.list[n++]; } else g.raising = now; }
  if (now.it) { /* gone on with below */ } else if (!now.c) { now.c = canvas(g.W + EDGE[0] * 2, g.H + EDGE[1] + 64); now.x = dense(now.c.getContext("2d"), MAP); } else now.x.own.clearRect(0, 0, now.c.width, now.c.height);
  now.x.home(); now.x.setTransform(1, 0, 0, 1, EDGE[0] / MAP, EDGE[1] / MAP); if (g.raising === now) { bits(now.it ||= few(now)); g.raising = now.it = null; } else for (const s of now.list) laying(now.x, s, null);
  now.map = null; g.stands = now; news_.push(ALL); return now.c;
}
function* few(now) { let n = 0; for (const s of now.list) { laying(now.x, s, null); if ((n += 1) % 16 === 0) yield; } }
// Which parts of the sheet have anything on them, a square of thirty-two dots at a time.
const ALL = [-1e5, -1e5, 1e5, 1e5], CELL = 32; let spots = null;
function busy(st, x, y) { // x, y: the corner of a square of the screen, in the room's own dots
  if (!st.map) { const w = Math.ceil(st.c.width / CELL) + 1, h = Math.ceil(st.c.height / CELL) + 1, m = new Uint8Array(w * h); for (const s of st.list) { const b = (s.b ||= spread(st.x, s)); for (let j = Math.max(0, b[1] >> 5); j <= Math.min(h - 1, (b[3] - 1) >> 5); j += 1) for (let i = Math.max(0, b[0] >> 5); i <= Math.min(w - 1, (b[2] - 1) >> 5); i += 1) m[j * w + i] = 1; } st.map = m; st.mw = w; st.mh = h; }
  const a = (x + EDGE[0]) >> 5, b = (y + EDGE[1]) >> 5, at = (i, j) => i >= 0 && j >= 0 && i < st.mw && j < st.mh && st.map[j * st.mw + i]; return at(a, b) || at(a + 1, b) || at(a, b + 1) || at(a + 1, b + 1);
}
// A piece of one canvas onto another, keeping inside the first.
function bit(x, im, sx, sy, dx, dy, w, h) { const a = Math.max(0, -sx), b = Math.max(0, -sy); w = Math.min(w, im.width - sx) - a; h = Math.min(h, im.height - sy) - b; if (w > 0 && h > 0) x.drawImage(im, sx + a, sy + b, w, h, dx + a, dy + b, w, h); }
// The ground, everything's shade, and what stands on it, in one picture. Only the boxes that changed are put together again.
function whole(g, room, boxes) {
  if (g.full) { for (const b of put(g, room, boxes)) void b; return; }
  if (!g.putting || boxes.length) { g.putting = { F: canvas(g.W, g.H), it: null }; g.putting.it = put(g, room, [ALL], g.putting.F); g.fx = null; }
  bits(g.putting.it); g.full = g.putting.F; g.putting = null;
}
function* put(g, room, boxes, F = g.full) {
  const x = (g.fx ||= dense(F.getContext("2d", { alpha: false }), MAP)), y = x.own, q = room.shell; F.dots = true;
  const [l0, u0, w0, v0] = q ? [(1 + q.px) * 24, (2 + q.py) * 24, (q.w - 2) * 24, (q.h - 3) * 24] : [0, 0, g.W, g.H];
  for (const [l1, u1, r1, d1] of boxes.includes(ALL) || boxes.length > 24 ? [ALL] : boxes) {
    const l = Math.max(0, l1), u = Math.max(0, u1), w = Math.min(g.W, r1) - l, h = Math.min(g.H, d1) - u; if (w <= 0 || h <= 0) continue;
    y.drawImage(g.c, l, u, w, h, l, u, w, h); yield;
    if (g.casts && g.casts.length) {
      const s = soft(g.W, g.H, l, u, w, h); for (const c of g.casts) { const a = Math.max(l, c.X), b = Math.max(u, c.Y), i = Math.min(l + w, c.X + c.m.width) - a, j = Math.min(u + h, c.Y + c.m.height) - b; if (i > 0 && j > 0) s.drawImage(c.m, a - c.X, b - c.Y, i, j, a, b, i, j); }
      // inside, it stays on the floor
      const a = Math.max(l, l0), b = Math.max(u, u0), i = Math.min(l + w, l0 + w0) - a, j = Math.min(u + h, u0 + v0) - b; if (i > 0 && j > 0) { x.globalAlpha = g.deep; y.drawImage(s.canvas, a, b, i, j, a, b, i, j); x.globalAlpha = 1; }
    }
    yield;
    for (const s of g.low || []) laying(x, s, [l, u, l + w, u + h]);
    if (g.stands) bit(y, g.stands.c, l + EDGE[0], u + EDGE[1], l, u, w, h);
    if (g.sparks) for (const e of g.sparks) if (e.d > u && e.u < u + h && (e.x + 5) * MAP > l && (e.x - 5) * MAP < l + w) for (const q of e.by) { if (q.k >= 0) y.drawImage(g.c, q.i, q.u, q.j - q.i, q.d - q.u, q.i, q.u, q.j - q.i, q.d - q.u); q.k = -1; q.free = null; }
  }
}
const alias = (q) => { let n = q.name; if (!atlas[n]) { const alt = { "prop/house": "prop/house-" + (["red", "blue", "straw"][(q.x + q.y) % 3]) }[n]; if (alt && atlas[alt]) n = alt; } return n; };
// Where a thing stands: x, y is its top left tile, w x h its base. Its feet are the middle of the bottom edge.
function place(q) { return { x: Math.round((q.x + (q.w || 1) / 2) * T), y: Math.round((q.y + (q.h || 1)) * T) - 3 }; }
function thing(ctx, q, t) { let n = alias(q), fr; const A = ACTS[n]; if (A) fr = A[q.act] ?? 0; if (n === "prop/flower") n = "prop/flower-white"; Look.draw(ctx, n, q.x, q.y, { ...q, frame: fr, t: t + q.x * 37 }); }
const ACTS = { "prop/lamp": { dead: 0, catching: 1, lit: 3 }, "prop/chest": { shut: 0, shaking: 1, open: 2 }, "prop/gate": { shut: 0, open: 1 }, "prop/lever": { off: 0, on: 1 }, "prop/hum-chest": { shut: 0, open: 1 }, "prop/torch-stand": { dead: 0, lit: 1 }, "prop/candle": { out: 0, lit: 1 }, "prop/brazier": { out: 0, lit: 1 } };
// Tall grass is one drawn clump, over and over, with its tips leaning on the wind.
const CLUMP = [".........4..........", "....4....4......4...", "....4...43..4...4...", ".4..43..43..4..43...", ".4...43.43.43..43..4", ".43..43.33.43.43..43", "..43.433.3343.43..43", "..43.333.3333433.43.", "..333.33.3233333.43.", "...33.3323323332433.", "...23322323323323 3.".replace(" ", "3"), "...22322222322322332", "....222212222222223.", "....12221122122222..", ".....111111111122...", "......00110111100...", ".......000.0000....."];
function blades(ctx, row, g, t) {
  const sets = (g.clumps ||= [-2, -1, 0, 1, 2].map((lean) => [0, 1, 2].map((k) => { const m = canvas(26, 17), x = m.getContext("2d"); m.dots = true; CLUMP.forEach((r, j) => { for (let i = 0; i < 20; i++) { const q = r[k === 1 ? 19 - i : i]; if (q !== ".") { x.fillStyle = tone(g.blades[Math.max(0, +q - (k === 2 && q > 2 ? 1 : 0))]); x.fillRect(3 + i + Math.round(lean * Math.max(0, 1 - j / 11)), j, 1, 1); } } }); return m; })));
  for (const [x, y, k] of row) ctx.stamp(sets[g.bent ? (Math.sin(t / 900 + x * 0.05) > 0.6 ? 3 : 4) : 2 + Math.round(Math.sin(t / 560 + x * 0.05 + y * 0.03) * 1.9)][k], 0, 0, 26, 17, x, y, -13, -15);
}
function stub(ctx, name, x, y, o) {
  const s = standIn(name), l = x - s.ax, u = y - s.ay; ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.fillStyle = "rgba(30,44,52,.3)"; ctx.fillRect(l, y - 2, s.w, 4); ctx.fillStyle = o.flash === "hit" ? "#d8404c" : "#6c6088"; const r = Math.min(8, s.w >> 2); ctx.fillRect(l + r, u, s.w - r * 2, s.h); ctx.fillRect(l, u + r, s.w, s.h - r); ctx.fillStyle = "#a49ac0"; ctx.fillRect(l + r, u + 1, s.w - r * 2, 2);
  if (s.w >= 40) { ctx.fillStyle = "#fff"; ctx.font = "8px sans-serif"; ctx.textAlign = "center"; ctx.fillText(name.split("/")[1], x, u + s.h / 2); } ctx.restore();
}

// ---- backdrops, painted by backs.js
const big = {}, waits = {};
const bigPic = (n) => { if (big[n] === undefined) { big[n] = null; waits[n] = image(new URL(n + ".png?v=" + V, BASE)).then((i) => { big[n] = i; }, () => {}); } return big[n]; };
const ALIAS = { dawnspire: "spire", home: "wick", town: "wick", tower: "spire" };
Look.wantBack = async (n) => { if (n === "title") { bigPic("logo"); await Promise.all([waits.logo, Places.titleHere()]); } };
for (const n of Object.keys(PAINT)) Look.backs[n] = (ctx, t, o) => back(ctx, n, t, o);
for (const a in ALIAS) Look.backs[a] = Look.backs[ALIAS[a]];
if (typeof window !== "undefined") window.Look = Look;
