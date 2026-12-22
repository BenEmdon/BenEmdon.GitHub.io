// The Long Road to Dawnspire: everything you can see goes through here.
// Drawings live in assets/img/game (sheets + atlas.json). A name with no drawing yet gets a plain stand-in.
import { T, Px, paintGround, noise, rnd } from "./ground.js";

const BASE = new URL("../../img/game/", import.meta.url);
const V = "k2";
let atlas = {}, sheets = {}, ready = null;
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Frames a second and which frames, by act. One-shot acts hold their last frame.
const ONCE = { wind: 1, attack: 1, cast: 1, swing: 1, hurt: 1, fall: 1, trick: 1, ult: 1, split: 1, spot: 1, open: 0 };
const FPS = { idle: 5, stand: 2, walk: 8, wind: 7, attack: 12, swing: 12, cast: 10, hurt: 10, fall: 8, trick: 8, ult: 9, sleep: 2, up: 6, split: 9 };
const SIZES = { "map/landlord": [48, 48], "map/tangle": [48, 48], "map/captain": [40, 44], "map/undertow": [48, 40], "map/cat": [18, 14], "map/goose": [18, 18], "fight/landlord": [190, 170], "fight/pond-man": [320, 180], "fight/leftover": [50, 60] };

function standIn(name) {
  const [a, b] = name.split("/"), [w, h] = SIZES[name] || (a === "fight" ? [84, 110] : a === "scene" ? [80, 125] : a === "map" ? [20, 26] : a === "pic" ? (b.startsWith("card") ? [48, 34] : [9, 9]) : [16, 16]);
  return { w, h, ax: a === "pic" ? 0 : w >> 1, ay: a === "pic" ? 0 : h - 2 };
}
const tints = new Map();
// A tinted copy of a sheet (hit = red, white = white, or a neckerchief colour), made once.
function tinted(sheet, how) {
  const k = sheet + how; if (tints.has(k)) return tints.get(k);
  const im = sheets[sheet], c = canvas(im.width, im.height), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
  if (how === "hit" || how === "white" || how === "dark") { x.globalCompositeOperation = "source-atop"; x.globalAlpha = how === "dark" ? 0.9 : how === "hit" ? 0.86 : 1; x.fillStyle = how === "hit" ? "#d8404c" : how === "dark" ? "#1c1430" : "#fffaf0"; x.fillRect(0, 0, c.width, c.height); }
  else { const n = parseInt(how.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, D = x.getImageData(0, 0, c.width, c.height), d = D.data; for (let i = 0; i < d.length; i += 4) { if (d[i] === 217 && d[i + 1] === 89 && d[i + 2] === 76) { d[i] = r; d[i + 1] = g; d[i + 2] = b; } else if (d[i] === 168 && d[i + 1] === 58 && d[i + 2] === 66) { d[i] = r * 0.74; d[i + 1] = g * 0.68; d[i + 2] = b * 0.78; } } x.putImageData(D, 0, 0); }
  tints.set(k, c); return c;
}
const coming = {};
const fetchSheet = (n) => (coming[n] ||= image(new URL(n + ".png?v=" + V, BASE)).then((i) => { sheets[n] = i; }, () => {}));
const ROW = { down: 0, up: 1, right: 2, left: 2 };

export const Look = {
  T,
  load() {
    return (ready ||= (async () => {
      atlas = await (await fetch(new URL("atlas.json?v=" + V, BASE))).json();
      const names = [...new Set(Object.values(atlas).filter((a) => a.k !== "b").map((a) => a.s))];
      await Promise.all(names.map(fetchSheet));
    })());
  },
  // Fight figures are big, so each comes in when it's first wanted. Ask early: Look.want(["fight/vulture", ...]) resolves when they're here.
  want: (names) => Promise.all(names.flatMap((n) => { const a = atlas[n]; return a ? [fetchSheet(a.s)] : []; })),
  has: (name) => !!atlas[name],
  size(name) { const a = atlas[name]; if (a) return { w: a.w, h: a.h, ax: a.ax, ay: a.ay }; return standIn(name); },
  // How long an act runs, in ms
  long(name, act) { const a = atlas[name], r = a && a.acts && a.acts[act]; const n = r ? r[1] : { wind: 2, attack: 4, swing: 4, cast: 4, hurt: 2, fall: 4, trick: 3, ult: 4 }[act] || 4; return Math.round((n / (FPS[act] || 8)) * 1000); },
  draw(ctx, name, x, y, o = {}) {
    x = Math.round(x); y = Math.round(y); const a = atlas[name], act = o.act || "stand", t = o.t || 0;
    if (!a) return stub(ctx, name, x, y, o);
    if (a.k !== "p" && name[0] === "m" && o.dir === "right") o = { ...o, flip: !o.flip }; // creatures are drawn looking left
    let fr = 0, row = 0, flip = !!o.flip, up = 0, cut = 0;
    if (a.k === "p") {
      row = ROW[o.dir || "down"]; if (o.dir === "left") flip = !flip;
      if (act === "walk") fr = Math.floor((t / 1000) * FPS.walk) % 4;
      else if (act === "cheer") { const u = (t % 520) / 520; up = Math.round(Math.sin(u * Math.PI) * 5); fr = u < 0.5 ? 1 : 3; }
      else if (act === "startled") up = Math.round(Math.sin(Math.min(1, t / 260) * Math.PI) * 6);
      else if (act === "sit") { cut = 5; up = -4; }
      else if (act === "hide") cut = 9;
    } else if (a.acts) {
      const r = a.acts[act] || a.acts[act === "stand" ? "idle" : act === "idle" ? "stand" : act === "swing" || act === "cast" ? "attack" : act === "walk" ? "stand" : "idle"] || [0, a.f];
      const k = Math.floor((t / 1000) * (r[2] || FPS[act] || 6)); fr = r[0] + (ONCE[act] ? Math.min(r[1] - 1, k) : k % r[1]);
    } else if (typeof o.frame === "number") fr = Math.min(a.f - 1, o.frame);
    else if (a.f > 1) fr = Math.floor((t / 1000) * 6) % a.f;
    if (typeof o.frame === "number") fr = Math.min((a.k === "p" ? 4 : a.f) - 1, o.frame);
    const put = (b, tint) => {
      if (!sheets[b.s]) { fetchSheet(b.s); return; }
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
    const gear = o.gear || [], pre = name.startsWith("fight/") ? "fight-gear/" : "gear/", under = gear.map((g) => atlas[pre + g + "-back"]).filter(Boolean);
    for (const g of under) put(g, o.flash);
    put(a, o.flash || (o.neck && o.neck.toLowerCase() !== "#d9594c" ? o.neck.toLowerCase() : null));
    for (const g of gear) { const e = atlas[pre + g]; if (e) put(e, o.flash || (g === "cloak" && o.neck && o.neck.toLowerCase() !== "#d9594c" ? o.neck.toLowerCase() : null)); }
    ctx.globalAlpha = was;
  },
  // ---- places
  // The whole map picture in the right order: floor, water, things, tall grass and people, front to back.
  // actors: [{name, x, y, act, dir, t, gear, neck, flash, alpha, up}] in map pixels. marks: drawn on the floor, under everybody.
  scene(ctx, room, t = 0, actors = [], o = {}) {
    Look.ground(ctx, room, t);
    if (o.floor) o.floor(ctx);
    const g = room._look, L = [];
    for (const b of g.still) L.push([b.y, b, 0]);
    for (const q in g.rows) L.push([+q + 1, g.rows[q], 1]);
    for (const q of room.things || []) { const s = place(q); L.push([s.y, { ...q, ...s }, 2]); }
    for (const q of actors) L.push([q.y + (q.z || 0), q, 3]);
    L.sort((a, b) => a[0] - b[0]);
    for (const [, q, k] of L) {
      if (k === 0) Look.draw(ctx, q.name, q.x, q.y, {});
      else if (k === 1) blades(ctx, q, g, t);
      else if (k === 2) thing(ctx, q, t);
      else if (q.paint) q.paint(ctx, q.x, q.y, t); else Look.draw(ctx, q.name, q.x, q.y - (q.up || 0), q);
    }
    Look.light(ctx, room, t, o.lights || []);
  },
  ground(ctx, room, t = 0) {
    if (ctx && ctx.kinds) { room = ctx; t = room || 0; ctx = null; }
    let g = room._look;
    if (!g || g.stamp !== room.stamp) {
      const r = { ...room, area: room.look || room.area, seed: room.seed || room.id, grid: room.kinds || room.grid }; const p = paintGround(r);
      const c = canvas(p.W, p.H); c.getContext("2d").putImageData(new ImageData(p.px.d, p.W, p.H), 0, 0);
      const rows = {}; for (const b of p.blades) (rows[b[1]] ||= []).push(b);
      const glints = [], G = rnd('glint' + r.seed); for (let i = 0; i < p.W * p.H; i++) if (p.water[i] && G() < 0.02) { const x = i % p.W, y = (i / p.W) | 0; let ok = 1; for (let k = -5; k <= 6 && ok; k++) if (!p.water[y * p.W + x + k] || !p.water[Math.max(0, y - 5) * p.W + x + k] || !p.water[Math.min(p.H - 1, y + 1) * p.W + x + k]) ok = 0; if (ok) glints.push([x, y, noise(x / 3, y / 3, 7) * 6.3]); }
      g = { stamp: room.stamp, c, rows, still: p.bloom, glints, look: p.look, W: p.W, H: p.H };
      Object.defineProperty(room, "_look", { value: g, enumerable: false, configurable: true, writable: true });
    }
    if (!ctx) return g.c;
    ctx.drawImage(g.c, 0, 0);
    // light sliding over the water, in whole dots
    const w = g.look.water; for (const [x, y, ph] of g.glints) { const s = Math.sin(t / 900 + ph + x * 0.05); if (s > 0.35) { const l = Math.round((s - 0.2) * 6); ctx.fillStyle = css(w[s > 0.9 ? 3 : 2]); ctx.fillRect(x - l, y, l * 2, 1); } }
    return g.c;
  },
  // Things in front of people when you sort yourself. scene() already does it.
  over() {},
  // The hour, and pools of light. lights: [{x, y, r, c}]
  light(ctx, room, t, lights) {
    const H = HOURS[room.hour || "day"], dark = room.dark; if (!H && !dark) return; const g = room._look, W = g.W, h = g.H;
    if (H) { ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = H; ctx.fillRect(0, 0, W, h); ctx.restore(); }
    const all = [...lights]; for (const q of room.things || []) { const e = GLOW[q.name]; if (e && (!e.act || (q.act || "lit") === e.act)) { const s = place(q); all.push({ x: s.x, y: s.y - e.up, r: e.r, c: e.c }); } }
    if (dark) {
      const m = (g.dark ||= canvas(W, h)), x = m.getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, W, h); x.fillStyle = "rgba(12,10,34," + (dark === true ? 0.88 : dark) + ")"; x.fillRect(0, 0, W, h); x.globalCompositeOperation = "destination-out";
      for (const l of all) for (const [k, a] of [[1, 0.22], [0.9, 0.3], [0.78, 0.45], [0.64, 0.7], [0.5, 1]]) { x.fillStyle = `rgba(0,0,0,${a})`; disc(x, l.x, l.y, l.r * k + Math.sin(t / 160 + k * 9) * 1.2); }
      ctx.drawImage(m, 0, 0);
    }
    if ((H && room.hour !== "day") || dark) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const l of all) if (!l.c || l.r > 60) for (const [k, a] of [[1, 0.035], [0.8, 0.04], [0.6, 0.05], [0.38, 0.06]]) { ctx.fillStyle = (l.c || "rgba(255,176,84,A)").replace("A", a); disc(ctx, l.x, l.y, l.r * k + Math.sin(t / 170 + k * 7) * 0.8); } ctx.restore(); }
  },
  // Backdrops for fights and scenes: painted 520 x 320 with the floor line at 190. Any window up to that size gets a cut from the middle.
  // o: { w, h, floor } is the window, and where the ground should start in it.
  back(ctx, name, t = 0, o = {}) { const w = o.w || 320, h = o.h || 180, n = Look.backs[name] ? name : "wick"; const f = Look.backs[n]; if (f) f(ctx, t, { floor: Math.round(h * 0.62), ...o, w, h }); },
  backs: {},
  // The title picture, 720 x 430, stood on the bottom edge. o: { w, h, logo, hero }. Everything in it moves a little.
  title(ctx, t = 0, o = {}) { titlePicture(ctx, t, { w: 480, h: 320, ...o }); },
  pic(ctx, name, x, y, o = {}) { const a = atlas[name]; if (a) { ctx.drawImage(sheets[a.s], a.x + (o.frame || 0) * a.w, a.y, a.w, a.h, x, y, a.w, a.h); return true; } const s = standIn(name); let n = 0; for (const c of name) n = (n * 31 + c.charCodeAt(0)) % 360; ctx.fillStyle = `hsl(${n} 35% 42%)`; ctx.fillRect(x, y, s.w, s.h); ctx.fillStyle = `hsl(${n} 45% 62%)`; ctx.fillRect(x + (s.w >> 2), y + (s.h >> 2), s.w >> 1, s.h >> 1); return false; },
};
const HOURS = { day: null, sunset: "#ffc8a0", night: "#7c88cc", deep: "#5c64a8", dawn: "#d8b4d0" };
const GLOW = { "prop/lamp": { act: "lit", up: 16, r: 44 }, "prop/fire": { up: 5, r: 40 }, "prop/torch": { up: 18, r: 40 }, "prop/torch-stand": { act: "lit", up: 12, r: 40 }, "prop/candle": { act: "lit", up: 8, r: 28 }, "prop/brazier": { act: "lit", up: 10, r: 46 } };
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
function disc(x, cx, cy, r) { cx = Math.round(cx); cy = Math.round(cy); for (let y = -Math.floor(r); y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); x.fillRect(cx - w, cy + y, w * 2, 1); } }
// Where a thing stands: x, y is its top left tile, w x h its base. Its feet are the middle of the bottom edge.
function place(q) { return { x: Math.round((q.x + (q.w || 1) / 2) * T), y: Math.round((q.y + (q.h || 1)) * T) - 3 }; }
function thing(ctx, q, t) { let n = q.name, fr; if (!atlas[n]) { const alt = { "prop/house": "prop/house-" + (["red", "blue", "straw"][(q.x + q.y) % 3]) }[n]; if (alt && atlas[alt]) n = alt; } const A = ACTS[n]; if (A) fr = A[q.act] ?? 0; if (n === "prop/flower") n = "prop/flower-white"; Look.draw(ctx, n, q.x, q.y, { ...q, frame: fr, t: t + q.x * 37 }); }
const ACTS = { "prop/lamp": { dead: 0, catching: 1, lit: 3 }, "prop/chest": { shut: 0, shaking: 1, open: 2 }, "prop/gate": { shut: 0, open: 1 }, "prop/lever": { off: 0, on: 1 }, "prop/hum-chest": { shut: 0, open: 1 }, "prop/torch-stand": { dead: 0, lit: 1 }, "prop/candle": { out: 0, lit: 1 } };
function blades(ctx, row, g, t) { const c = g.look.hide; for (const [x, y, h, i, big] of row) { const sw = Math.sin(t / 500 + x * 0.09) * 0.9; for (let k = 0; k < h; k++) { const u = k / h; ctx.fillStyle = css(c[Math.min(4, Math.max(0, Math.floor(u * 3.4 + (i < 0 ? 0.9 : 0) - (i > 1 ? 0.7 : 0) + big * 0.5)))]); ctx.fillRect(Math.round(x + u * u * (i * 1.5 + sw)), y - k, 1, 1); } } }
function stub(ctx, name, x, y, o) {
  const s = standIn(name), l = x - s.ax, u = y - s.ay; ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.fillStyle = "rgba(30,44,52,.3)"; ctx.fillRect(l, y - 2, s.w, 4); ctx.fillStyle = o.flash === "hit" ? "#d8404c" : "#6c6088"; const r = Math.min(8, s.w >> 2); ctx.fillRect(l + r, u, s.w - r * 2, s.h); ctx.fillRect(l, u + r, s.w, s.h - r); ctx.fillStyle = "#a49ac0"; ctx.fillRect(l + r, u + 1, s.w - r * 2, 2);
  if (s.w >= 40) { ctx.fillStyle = "#fff"; ctx.font = "8px sans-serif"; ctx.textAlign = "center"; ctx.fillText(name.split("/")[1], x, u + s.h / 2); } ctx.restore();
}
if (typeof window !== "undefined") window.Look = Look;

// ---- backdrops
const BACKS = { wick: 1, desert: 1, seaside: 1, cave: 1, forest: 1, field: 1, halls: 1, cellars: 1, spire: 1, roof: 1, ruins: 1 };
const big = {}, top = {};
const bigPic = (n) => { if (big[n] === undefined) { big[n] = null; waits[n] = image(new URL(n + ".png?v=" + V, BASE)).then((i) => { const c = canvas(1, 1), x = c.getContext("2d"); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, 1, 1).data; top[n] = `rgb(${d[0]},${d[1]},${d[2]})`; big[n] = i; }, () => {}); } return big[n]; };
const ALIAS = { dawnspire: "spire", home: "wick", town: "wick", tower: "spire" };
Look.wantBack = (n) => (n === "title" ? Promise.all([...LAYERS.map((l) => "title-" + l), "logo"].map(soon)) : soon("back-" + (ALIAS[n] || n)));
const soon = (n) => { bigPic(n); return waits[n]; }, waits = {};
for (const n in BACKS) Look.backs[n] = (ctx, t, { w, h, floor }) => {
  const im = bigPic("back-" + n); if (!im) { ctx.fillStyle = "#2c2448"; ctx.fillRect(0, 0, w, h); return; }
  const ox = Math.round((w - 520) / 2), oy = Math.round(floor - 190);
  if (oy > 0) { ctx.fillStyle = top["back-" + n]; ctx.fillRect(0, 0, w, oy); }
  ctx.drawImage(im, ox, oy);
  if (w > 520 || oy + 320 < h) { for (let y = oy + 320; y < h; y += 80) ctx.drawImage(im, 0, 236, 520, 80, ox, y, 520, 80); if (w > 520) { ctx.drawImage(im, 0, 0, 4, 320, 0, oy, ox + 1, 320); ctx.drawImage(im, 516, 0, 4, 320, ox + 519, oy, ox + 1, 320); } }
  const dot = (x, y, c, a = 1, b = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x) + ox + 100, Math.round(y) + oy + 74, a, b); };
  LIFE[n](dot, t / 1000);
};
for (const a in ALIAS) Look.backs[a] = Look.backs[ALIAS[a]];
const R = (i, s = 1) => noise(i * 7.31 + 0.5, s * 3.77 + 0.5, 11);
const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + b - a) % (b - a));
const birds = (dot, t, n, y, c) => { for (let i = 0; i < n; i++) { const x = wrap(R(i) * 900 + t * (9 + i * 2), -110, 430), v = y + R(i, 2) * 30 + Math.sin(t * 0.7 + i) * 3, up = Math.sin(t * 7 + i * 2) > 0; dot(x, v, c); dot(x - 1, v - (up ? 1 : 0), c); dot(x + 1, v - (up ? 1 : 0), c); dot(x - 2, v - (up ? 1 : -1), c); dot(x + 2, v - (up ? 1 : -1), c); } };
const glint = (dot, t, n, y0, y1, c, x0 = -100, x1 = 420) => { for (let i = 0; i < n; i++) { const s = Math.sin(t * 1.3 + i * 2.4); if (s > 0.2) { const l = Math.round(s * 5); dot(x0 + R(i) * (x1 - x0) - l, y0 + R(i, 3) * (y1 - y0), c, l * 2); } } };
const flames = (dot, t, a, b, y = 43) => { for (const x of [-56, 28, 112, 206, 290, 374]) { const f = Math.floor(t * 9 + x); dot(x - 2 + (f % 2), y - 2 - (f % 3), a, 3, 3); dot(x - 1 + ((f * 7) % 3) - 1, y - 5 - (f % 2), b, 1, 2); const u = (t * 0.8 + x * 0.13) % 1; if (u < 0.7) dot(x + Math.sin(u * 9 + x) * 3, y - 6 - u * 16, b); } };
const LIFE = {
  wick(dot, t) { birds(dot, t, 3, -20, "#46648c"); for (let i = 0; i < 14; i++) { const x = wrap(R(i) * 520 + t * (10 + R(i, 4) * 8), -100, 420), y = 90 + R(i, 2) * 120 + Math.sin(t * 1.4 + i * 2) * 7; dot(x, y, i % 3 ? "#fff6e0" : "#f8c0b8", Math.sin(t * 5 + i) > 0 ? 2 : 1); } },
  desert(dot, t) { for (let i = 0; i < 30; i++) { const v = 40 + R(i, 4) * 50, x = wrap(R(i) * 520 + t * v, -120, 420), y = 112 + R(i, 2) * R(i, 2) * 130 + Math.sin(t * 2 + i) * 2; dot(x, y, i % 3 ? "#fae8bc" : "#d8a868", 2 + (i % 5)); } birds(dot, t * 0.6, 2, -14, "#8c6470"); },
  seaside(dot, t) { glint(dot, t, 46, 88, 118, "#d4f4f8", 40); birds(dot, t, 4, 0, "#f8fcff"); const s = Math.sin(t * 0.9) * 2.4; for (let x = -100; x < 420; x += 2) { const y = 126 + Math.sin(x * 0.03 + 0.6) * 3 - Math.max(0, 40 - x) * 0.1 + s + Math.sin(x * 0.11) * 1.3; dot(x, y, "#ffffff", 2); if (s > 0) dot(x, y - 1, "#a8e0e4", 2); } },
  cave(dot, t) { for (let i = 0; i < 34; i++) { const x = 150 + R(i) * 22, y = wrap(R(i, 2) * 170 + t * (90 + R(i, 3) * 50), -40, 100); dot(x, y, i % 3 ? "#e4fcfc" : "#7ccce0", 1, 3 + (i % 5)); } for (let i = 0; i < 9; i++) dot(144 + R(i + Math.floor(t * 8)) * 34, 97 + R(i, 5) * 6, "#f0ffff", 2); glint(dot, t, 16, 101, 118, "#8ce4ec", 80, 240); for (let i = 0; i < 5; i++) { const u = (t * 0.5 + R(i) * 3) % 3; if (u < 0.6) dot(-60 + R(i, 7) * 440, 20 + u * u * 270, "#a0dcf0", 1, 2); } for (const [x, y] of [[-30, 118], [40, 116], [222, 111], [280, 112], [364, 118]]) if (Math.sin(t * 1.7 + x) > 0.86) { dot(x - 1, y, "#fff", 3); dot(x, y - 1, "#fff", 1, 3); } },
  forest(dot, t) { for (let i = 0; i < 26; i++) { const a = Math.sin(t * 1.6 + i * 1.7); if (a > -0.1) dot(-90 + R(i) * 500 + Math.sin(t * 0.4 + i) * 9, 40 + R(i, 2) * 130 + Math.cos(t * 0.5 + i * 2) * 7, a > 0.6 ? "#fbffc8" : "#c8e88c", a > 0.7 ? 2 : 1, a > 0.7 ? 2 : 1); } for (let i = 0; i < 6; i++) { const u = (t * 0.07 + R(i)) % 1; dot(-60 + R(i, 3) * 420 + Math.sin(u * 22) * 8, 10 + u * 130, "#8cc058", 2); } },
  field(dot, t) { birds(dot, t, 5, -6, "#5c6484"); for (let i = 0; i < 34; i++) { const v = 26 + R(i, 4) * 26, x = wrap(R(i) * 520 + t * v, -110, 430), y = 96 + R(i, 2) * 130 + Math.sin(t * 1.8 + i) * 5; dot(x, y, i % 4 ? "#fff0b0" : "#ffffff", i % 3 ? 1 : 2); } },
  halls(dot, t) { flames(dot, t, "#ffd468", "#fff4b8"); }, cellars(dot, t) { flames(dot, t, "#a0f4d4", "#e8fff4"); glint(dot, t, 26, 125, 132, "#c4fcec"); },
  spire(dot, t) { flames(dot, t, "#c4b4ff", "#f4f0ff"); for (let i = 0; i < 12; i++) { const u = (t * 0.05 + R(i)) % 1; dot(-90 + R(i, 3) * 500 + Math.sin(u * 14 + i) * 5, 170 - u * 200, "#8c7cc8"); } },
  roof(dot, t) { for (let i = 0; i < 40; i++) { const s = Math.sin(t * 2.1 + i * 1.9); if (s > 0.55) { const x = -98 + R(i) * 516, y = -70 + R(i, 2) * 150; dot(x, y, "#ffffff"); if (s > 0.94) { dot(x - 1, y, "#c8d0f8", 3); dot(x, y - 1, "#c8d0f8", 1, 3); } } } for (let i = 0; i < 16; i++) { const x = wrap(R(i, 6) * 520 + t * 60, -100, 420); dot(x, 40 + R(i, 7) * 160, "#7c6cb0", 4 + (i % 5)); } },
  ruins(dot, t) { flames(dot, t, "#ffd468", "#fff4b8"); for (const [x, y] of [[60, 60], [252, 76], [-40, 50]]) for (let i = 0; i < 14; i++) dot(x + R(i, 4) * 3 - 1, wrap(i * 21 + t * 120, -74, y), "#f6dca8", 1, 5); },
};
// ---- the title
const LAYERS = ["sky", "clouds", "far", "near", "man", "near2", "front"];
function titlePicture(ctx, t, { w, h, logo, hero, floor }) {
  const L = {}; let ok = true; for (const l of LAYERS) if (!(L[l] = bigPic("title-" + l))) ok = false; if (logo) L.logo = bigPic("logo");
  if (!ok) { ctx.fillStyle = "#1c1c50"; ctx.fillRect(0, 0, w, h); return; }
  const s = t / 1000, oy = h - 430, mid = Math.round(w / 2 - 366 + (w < 260 ? 22 : 0)), put = (l, dx, dy = 0) => ctx.drawImage(L[l], Math.round(mid + dx), oy + dy);
  if (oy > 0) { ctx.fillStyle = "#1c1c50"; ctx.fillRect(0, 0, w, oy); }
  const sway = Math.sin(s * 0.09) * 1; put("sky", 0); const dot = (x, y, c, a = 1, b = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x) + mid + 120, Math.round(y) + oy + 110, a, b); };
  for (let i = 0; i < 50; i++) { const k = Math.sin(s * 1.7 + i * 2.3); if (k > 0.6) { const x = -118 + R(i) * 716, y = -108 + R(i, 2) * 170; dot(x, y, "#ffffff"); if (k > 0.95) { dot(x - 1, y, "#c8d0f8", 3); dot(x, y - 1, "#c8d0f8", 1, 3); } } }
  const c = Math.round(wrap(s * 1.1, 0, 720)); put("clouds", c); put("clouds", c - 720);
  put("far", 0); for (let y = 0; y < 48; y += 1) if ((y * 3 - Math.floor(s * 26)) % 7 === 0) dot(251 - y * 0.05, 150 + y, "#ffffff", 2);
  glint(dot, s, 24, 214, 244, "#fcd8c8", -120, 110); birds(dot, s, 4, 96, "#4c3c74"); put("near", 0);
  // He breathes about twice a minute. Now and then he has a look.
  const b = Math.round(Math.sin(s * 0.5) * 0.8 + 0.2); put("man", 0, -b);
  const look = s % 34; if (look > 21 && look < 26 && !(look > 23 && look < 23.2)) { const gx = look > 23.2 ? 1 : 0; for (const x of [106, 120]) { dot(x, 214 - b, "#1c2c44", 5, 4); dot(x + 1 + gx, 215 - b, "#ffe08c", 2, 2); } } else for (const x of [106, 120]) dot(x, 216 - b, "#1f4452", 5, 1);
  put("near2", 0); for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) { const u = (s * 0.14 + k / 7 + i * 0.3) % 1; dot([339, 366, 388][i] + Math.sin(u * 5 + i) * (2 + u * 5), 234 - u * 26, u > 0.6 ? "#b89cb8" : "#dcc4cc", u < 0.75 ? 2 : 1, u < 0.6 ? 2 : 1); }
  put("front", 0); for (let i = 0; i < 18; i++) { const a = Math.sin(s * 1.3 + i * 1.9); if (a > 0) dot(-110 + R(i) * 700 + Math.sin(s * 0.5 + i) * 8, 250 + R(i, 2) * 60 + Math.cos(s * 0.6 + i) * 5, a > 0.7 ? "#fff8c0" : "#e8c878"); }
  if (hero) hero(ctx, mid + 120 + 266, oy + 110 + 288, s);
  if (logo && L.logo) { const lx = Math.round(w / 2 - 107), room = oy + 110 + 62, ly = Math.max(-6, Math.min(Math.round(room / 2 - 30), room - 58)); ctx.drawImage(L.logo, lx, typeof logo === "number" ? logo : ly); }
}
