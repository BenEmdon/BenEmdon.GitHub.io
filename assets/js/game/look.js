// The Long Road to Dawnspire: everything you can see goes through here.
// Drawings live in assets/img/game (sheets + atlas.json). A name with no drawing yet gets a plain stand-in.
import { MAP } from "./dense.js?v=k3";
import { enough, rest } from "./slack.js?v=k3";
import * as Places from "./places.js?v=k3";
import { PAINT, back } from "./backs.js?v=k3";
import { T, Px, painted, LOOKS } from "./ground.js?v=k3";

const BASE = new URL("../../img/game/", import.meta.url);
const V = "k3";
const NEW = ["n-foes", "n-bosses", "n-pals", "n-fighters", "n-busts", "n-props", "n-gear", "n-icons", "n-cards", "n-scenes", "n-people"];
// How many dots there are to one of the game's units: on the map, in a fight (it depends on the screen), and close up.
export const FINE = { map: MAP, wee: 2, bust: 1 };
const fine = (name) => { const f = name.split("/")[0]; return f === "wee" || f === "wee-gear" || f === "big" ? FINE.wee : f === "bust" || f === "fight" ? FINE.bust : FINE.map; };
let atlas = {}, sheets = {}, ready = null;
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
const plan = (room) => ({ area: room.look || room.area, seed: room.seed || room.id, grid: room.kinds || room.grid, w: room.w, h: room.h });
function laid(room, p) {
  const c = canvas(p.W, p.H); c.getContext("2d").putImageData(new ImageData(p.d, p.W, p.H), 0, 0);
  const g = { stamp: room.stamp, c, rows: p.rows, still: p.still, glints: p.glints, look: LOOKS[room.look || room.area] || LOOKS.wick, W: p.W, H: p.H };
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
  // Their white and dark copies, made before the fight and not halfway through the first hit.
  flashes(names) { const x = canvas(1, 1).getContext("2d"); for (const n of new Set(names.map((v) => atlas[v] && atlas[v].s).filter((v) => sheets[v]))) for (const how of ["white", "dark"]) x.drawImage(tinted(n, how), 0, 0, 1, 1, 0, 0, 1, 1); },
  load() {
    return (ready ||= (async () => {
      atlas = await (await fetch(new URL("atlas.json?v=" + V, BASE))).json();
      // The new drawings, laid over the old list as they're done. Each is made of the picture's own dots (d: 1, see dense.js).
      const lists = await Promise.all(NEW.map((n) => fetch(new URL(n + ".json?v=" + V, BASE)).then((r) => (r.ok ? r.json() : {}), () => ({}))));
      for (const l of lists) Object.assign(atlas, l);
      const names = [...new Set(Object.values(atlas).filter((a) => a.k !== "b").map((a) => a.s))];
      await Promise.all(names.map(fetchSheet));
    })());
  },
  // Fight figures are big, so each comes in when it's first wanted. Ask early: Look.want(["fight/vulture", ...]) resolves when they're here.
  want: (names) => Promise.all(names.flatMap((n) => { const a = atlas[n]; return a ? [fetchSheet(a.s), ...(n.startsWith("wee/hero-") ? [fetchSheet("wee-gear")] : [])] : []; })),
  has: (name) => !!atlas[name],
  size(name) { const a = atlas[name]; if (a && a.d) { const k = fine(name); return { w: Math.ceil(a.w / k), h: Math.ceil(a.h / k), ax: Math.round(a.ax / k), ay: Math.round(a.ay / k), d: a }; } if (a) return { w: a.w, h: a.h, ax: a.ax, ay: a.ay }; return standIn(name); },
  // How long an act runs, in ms
  long(name, act) { const a = atlas[name], r = a && a.acts && a.acts[act]; const n = r ? r[1] : { wind: 2, attack: 4, swing: 4, cast: 4, hurt: 2, fall: 4, trick: 3, ult: 4 }[act] || 4; return Math.round((n / ((r && r[2]) || FPS[act] || 8)) * 1000); },
  draw(ctx, name, x, y, o = {}) {
    x = Math.round(x); y = Math.round(y); const a = atlas[name], act = o.act || "stand", t = o.t || 0;
    if (!a) return stub(ctx, name, x, y, o);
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
        const n = b.k === "p" ? row * b.f + fr : fr, [qx, qy, qw, qh, ox, oy] = b.q[Math.min(n, b.q.length - 1)], im = tint ? tinted(b.s, tint) : sheets[b.s], k = fine(name), low = Math.min(qh, Math.max(0, b.h - Math.round(cut * k) - oy));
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
    Look.ground(ctx, room, t, o);
    if (o.floor) o.floor(ctx);
    const g = room._look, L = [];
    for (const b of g.still) L.push([b.y, b, 0]);
    for (const q in g.rows) L.push([+q + 1, g.rows[q], 1]);
    for (const q of room.things || []) { const s = place(q); L.push([s.y, { ...q, ...s }, 2]); }
    for (const q of actors) L.push([q.y + (q.z || 0), q, 3]);
    L.sort((a, b) => a[0] - b[0]);
    const { top = -1e4, end = 1e4 } = o;
    for (const [at, q, k] of L) {
      const own = k === 3 ? q.y : at; // steps sort far under everything, and still stand where they stand
      if (Math.max(at, own) < top - 24 || Math.min(at, own) > end + 120) continue; // nowhere near the screen
      rest();
      if (k === 0) Look.draw(ctx, q.name, q.x, q.y, {});
      else if (k === 1) blades(ctx, q, g, t);
      else if (k === 2) thing(ctx, q, t);
      else if (q.paint) q.paint(ctx, q.x, q.y, t); else Look.draw(ctx, q.name, q.x, q.y - (q.up || 0), q);
    }
    enough();
    Look.light(ctx, room, t, o.lights || []);
  },
  ground(ctx, room, t = 0, { top = -1e4, end = 1e4 } = {}) {
    if (ctx && ctx.kinds) { room = ctx; t = room || 0; ctx = null; }
    let g = room._look;
    if (!g || g.stamp !== room.stamp) g = laid(room, painted(plan(room)));
    if (!ctx) return g.c;
    ctx.drawImage(g.c, 0, 0);
    // light sliding over the water, in whole dots
    const w = (g.shine ||= g.look.water.map(css)); let was = 0; for (const [x, y, ph] of g.glints) { if (y < top || y > end) continue; const s = Math.sin(t / 900 + ph + x * 0.05); if (s > 0.35) { const l = Math.round((s - 0.2) * 6); const c = s > 0.9 ? 3 : 2; if (c !== was) ctx.fillStyle = w[was = c]; ctx.fillRect(x - l, y, l * 2, 1); } }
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
  // Nobody's going back there: give the memory back now, not when somebody gets round to it.
  forget(room) {
    if (!room) return;
    const k = waiting.findIndex((j) => j.room === room && !j.sent);
    if (k >= 0) waiting.splice(k, 1)[0].ok();
    const g = room._look;
    if (!g) return;
    for (const c of [g.c, g.dark, g.warm]) if (c) { c.width = 0; c.height = 0; }
    room._look = null;
  },
  // Things in front of people when you sort yourself. scene() already does it.
  over() {},
  // The hour, and pools of light. lights: [{x, y, r, c}]
  light(ctx, room, t, lights) {
    const H = HOURS[room.hour || "day"], dark = room.dark; if (!H && !dark) return; const g = room._look, W = g.W, h = g.H;
    const all = [...lights]; for (const q of room.things || []) { const e = GLOW[q.name]; if (e && (!e.act || (q.act || "lit") === e.act)) { const s = place(q); all.push({ x: s.x, y: s.y - e.up, r: e.r, c: e.c, k: e.k }); } else if (LATE.has(room.hour) && !dark && /^prop\/(wagon|house|bakery)/.test(q.name)) { const s = place(q); all.push({ x: s.x, y: s.y - 2, r: 46, c: "rgba(255,150,84,A)", k: 0.12 }); } } // somebody's in, and there's a lamp lit
    if (H) { // The hour's colour over everything, except round a big fire, where it's warm instead.
      const hot = all.filter((l) => l.k); let f = H;
      if (hot.length) {
        const m = (g.warm ||= canvas(W, h)), x = m.getContext("2d"); x.fillStyle = H; x.fillRect(0, 0, W, h);
        for (const l of hot) for (const [r, c] of [[1.15, "#c89a94"], [0.86, "#f0c49c"], [0.5, "#fff0d0"]]) { const p = pool(Math.round(l.r * r + Math.sin(t / 170 + l.x)), c, 1); x.drawImage(p, Math.round(l.x) - (p.width >> 1), Math.round(l.y) - (p.height >> 1)); }
        f = m;
      }
      ctx.save(); ctx.globalCompositeOperation = "multiply"; if (f === H) { ctx.fillStyle = H; ctx.fillRect(0, 0, W, h); } else ctx.drawImage(f, 0, 0); ctx.restore();
    }
    if (dark) {
      const m = (g.dark ||= canvas(W, h)), x = m.getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, W, h); x.fillStyle = "rgba(12,10,34," + (dark === true ? 0.88 : dark) + ")"; x.fillRect(0, 0, W, h); x.globalCompositeOperation = "destination-out";
      for (const l of all) { const p = pool(Math.round(l.r + Math.sin(t / 160 + l.x) * 1.3), "#000", 1); x.drawImage(p, Math.round(l.x) - (p.width >> 1), Math.round(l.y) - (p.height >> 1)); }
      ctx.drawImage(m, 0, 0);
    }
    if ((H && room.hour !== "day") || dark) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const l of all) if (!l.c || l.r > 60 || l.k) { const p = pool(Math.round(l.r * 0.9 + Math.sin(t / 170 + l.x) * 1), (l.c || "rgba(255,176,84,A)").replace("A", l.k ? 0.1 : 0.16), 0); ctx.drawImage(p, Math.round(l.x) - (p.width >> 1), Math.round(l.y) - (p.height >> 1)); } ctx.restore(); }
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
// A pool of light in dots: whole in the middle, thinning out through the checker. Made once a size.
const pools = new Map();
function pool(r, c, full) {
  const k = r + c + full; if (pools.has(k)) return pools.get(k); if (pools.size > 90) pools.clear();
  const m = canvas(r * 2 + 2, r * 2 + 2), x = m.getContext("2d"); x.fillStyle = c;
  for (let j = 0; j < r * 2 + 2; j++) for (let i = 0; i < r * 2 + 2; i++) { const d = Math.hypot(i - r - 0.5, j - r - 0.5) / r, v = full ? (1 - d) * 2.3 : (1 - d) * 1.5; if (v > (Places.bayer(i, j) + 0.5) / 16) x.fillRect(i, j, 1, 1); }
  pools.set(k, m); return m;
}
function disc(x, cx, cy, r) { cx = Math.round(cx); cy = Math.round(cy); for (let y = -Math.floor(r); y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); x.fillRect(cx - w, cy + y, w * 2, 1); } }
// Where a thing stands: x, y is its top left tile, w x h its base. Its feet are the middle of the bottom edge.
function place(q) { return { x: Math.round((q.x + (q.w || 1) / 2) * T), y: Math.round((q.y + (q.h || 1)) * T) - 3 }; }
function thing(ctx, q, t) { let n = q.name, fr; if (!atlas[n]) { const alt = { "prop/house": "prop/house-" + (["red", "blue", "straw"][(q.x + q.y) % 3]) }[n]; if (alt && atlas[alt]) n = alt; } const A = ACTS[n]; if (A) fr = A[q.act] ?? 0; if (n === "prop/flower") n = "prop/flower-white"; Look.draw(ctx, n, q.x, q.y, { ...q, frame: fr, t: t + q.x * 37 }); }
const ACTS = { "prop/lamp": { dead: 0, catching: 1, lit: 3 }, "prop/chest": { shut: 0, shaking: 1, open: 2 }, "prop/gate": { shut: 0, open: 1 }, "prop/lever": { off: 0, on: 1 }, "prop/hum-chest": { shut: 0, open: 1 }, "prop/torch-stand": { dead: 0, lit: 1 }, "prop/candle": { out: 0, lit: 1 }, "prop/brazier": { out: 0, lit: 1 } };
// Tall grass is one drawn clump, over and over, with its tips leaning on the wind.
const CLUMP = ["......4......", "..4...4...4..", "..43.443.34..", "4.33.343.33.4", "33.334333.333", ".33.3433.332.", ".2333343332..", "..233333322..", "..22333322...", "...1222221...", "...0112110..."];
function blades(ctx, row, g, t) {
  const c = g.look.hide, sets = (g.clumps ||= [-1, 0, 1].map((lean) => [0, 1, 2].map((k) => { const m = canvas(15, 11), x = m.getContext("2d"); CLUMP.forEach((r, j) => { for (let i = 0; i < 13; i++) { const q = r[k === 1 ? 12 - i : i]; if (q !== ".") { x.fillStyle = css(c[Math.max(0, +q - (k === 2 && q > 2 ? 1 : 0))]); x.fillRect(1 + i + (j < 3 ? lean : j < 5 && lean > 0 ? lean : 0), j, 1, 1); } } }); return m; })));
  for (const [x, y, k] of row) ctx.drawImage(sets[1 + Math.round(Math.sin(t / 560 + x * 0.05 + y * 0.03) * 1.2)][k], x - 7, y - 10);
}
function stub(ctx, name, x, y, o) {
  const s = standIn(name), l = x - s.ax, u = y - s.ay; ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.fillStyle = "rgba(30,44,52,.3)"; ctx.fillRect(l, y - 2, s.w, 4); ctx.fillStyle = o.flash === "hit" ? "#d8404c" : "#6c6088"; const r = Math.min(8, s.w >> 2); ctx.fillRect(l + r, u, s.w - r * 2, s.h); ctx.fillRect(l, u + r, s.w, s.h - r); ctx.fillStyle = "#a49ac0"; ctx.fillRect(l + r, u + 1, s.w - r * 2, 2);
  if (s.w >= 40) { ctx.fillStyle = "#fff"; ctx.font = "8px sans-serif"; ctx.textAlign = "center"; ctx.fillText(name.split("/")[1], x, u + s.h / 2); } ctx.restore();
}

// ---- backdrops, painted by backs.js
const big = {}, waits = {};
const bigPic = (n) => { if (big[n] === undefined) { big[n] = null; waits[n] = image(new URL(n + ".png?v=" + V, BASE)).then((i) => { big[n] = i; }, () => {}); } return big[n]; };
const ALIAS = { dawnspire: "spire", home: "wick", town: "wick", tower: "spire" };
Look.wantBack = async (n) => { if (n === "title") { bigPic("logo"); await waits.logo; } };
for (const n of Object.keys(PAINT)) Look.backs[n] = (ctx, t, o) => back(ctx, n, t, o);
for (const a in ALIAS) Look.backs[a] = Look.backs[ALIAS[a]];
if (typeof window !== "undefined") window.Look = Look;
