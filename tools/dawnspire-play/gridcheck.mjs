// Does everything on the map stand where it could stand?
//   node gridcheck.mjs [how many seeds, 40] [first seed number, 0] [--json out.json] [--sizes sizes.json] [--room seed stop floor --map out.ppm]
// Plays nothing and changes nothing. It deals whole roads, lets the game's own code lay every room out and say
// where each drawing goes, and then goes by the DRAWINGS, dot by dot (24 to a square), not by the squares the code thinks they take.
// The rules it holds rooms to are in the art system's page on the grid. No browser: the few things it wants from one are made up below.
import module from 'node:module'; import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), JS = path.join(ROOT, 'assets/js/game'), ART = path.join(ROOT, 'assets/img/game');
const arg = process.argv.slice(2), flag = (n, k = 1) => { const i = arg.indexOf(n); return i < 0 ? null : arg.splice(i, k + 1).slice(1); };
const one = flag('--room', 3), out = (flag('--json') || [])[0], picture = (flag('--map') || [])[0], sizes = (flag('--sizes') || [])[0], [MANY = 40, FROM = 0] = arg.map(Number);

/* ---------- the game's code, without a browser ---------- */
// Whatever is marked `past` below grows out where nobody goes, for windows wider than the room.
// The woods and the rocks round a room are painted into the ground, so the painter is asked to say where it stood each one. Nothing else in it changes; painting itself is skipped.
globalThis.__edge = [];
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('gridcheck: the game has changed, cannot find: ' + a); return s.replace(a, b); };
const patch = {
  land: (s) => swap(swap(s, 'grow(p, a, X, Y, flip, room.weather === "snow"); }', 'globalThis.__edge.push([a, X, Y, flip]); }'), 'if (a.k) p.put(a, X, Y, { flip: false }); else slab(p, X, Y, a.w, a.h, n, Z); }', 'globalThis.__edge.push([a, X, Y, false]); }'),
  tiles: (s) => swap(swap(swap(s, 'open.set(name, { w, h, ax, ay, k })', 'open.set(name, { w, h, ax, ay, k, name })'), 'each(x, y, w, h, f) {', 'each(x, y, w, h, f) { return this;'), 'rgba(from = 0, to = this.h) {', 'rgba(from = 0, to = this.h) { return new Uint8ClampedArray(4);'),
};
module.registerHooks({ load(url, ctx, next) { const m = url.match(/assets\/js\/game\/([\w-]+)\.js/); if (!m) return next(url, ctx); let s = fs.readFileSync(path.join(JS, m[1] + '.js'), 'utf8'); if (patch[m[1]]) s = patch[m[1]](s); return { format: 'module', source: s, shortCircuit: true }; } });
const pen = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (t[k] = /ImageData$/.test(String(k)) ? (...a) => { const [w, h] = a.length > 2 ? a.slice(2) : a; return { data: new Uint8ClampedArray(4), width: w, height: h }; } : k === 'measureText' ? () => ({ width: 8 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (t, k, v) => (t[k] = v, true) });
const el = () => ({ width: 8, height: 8, style: {}, dataset: {}, classList: { add() {}, remove() {} }, getContext() { return this._c ||= Object.assign(pen(), { canvas: this }); }, toDataURL: () => '', addEventListener() {}, append() {}, setAttribute() {} });
Object.assign(globalThis, { document: { createElement: el, querySelector: () => null, addEventListener() {}, body: el(), documentElement: el() }, window: globalThis, innerWidth: 390, innerHeight: 844, devicePixelRatio: 3, screen: { width: 390, height: 844 }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, requestAnimationFrame: () => 0, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
globalThis.ImageData = class { constructor(d, w, h) { Object.assign(this, { data: d, width: w, height: h }); } };
globalThis.Image = class { set src(v) { this.width = this.height = 2048; setTimeout(() => this.onload && this.onload()); } async decode() {} };
globalThis.fetch = async (u) => { const f = fileURLToPath(String(u).split('?')[0]); return { ok: true, json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) }; };
const I = (n) => import(pathToFileURL(path.join(JS, n + '.js')).href + '?v=k3');
const [Road, Run, V, { Look }, C, Kit] = [await I('road'), await I('run'), await I('mapview'), await I('look'), await I('castle'), await I('kit')];
await Look.all();
const { x: PX, y: PY } = V.PAD, S = 24, D = 1.5;

/* ---------- which dots of a drawing are there ---------- */
const sheets = {};
function png(name) { // alpha only
  if (sheets[name]) return sheets[name];
  const b = fs.readFileSync(path.join(ART, name + '.png')); let at = 8, w, h, type, trns = null; const parts = [];
  while (at < b.length) { const n = b.readUInt32BE(at), k = b.toString('latin1', at + 4, at + 8), d = b.subarray(at + 8, at + 8 + n); if (k === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8) throw new Error(name + ': 8 bits a dot wanted'); type = d[9]; } else if (k === 'tRNS') trns = d; else if (k === 'IDAT') parts.push(d); at += n + 12; }
  const raw = zlib.inflateSync(Buffer.concat(parts)), bpp = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], row = w * bpp, o = Buffer.alloc(row * h), a = new Uint8Array(w * h);
  for (let y = 0; y < h; y += 1) { const f = raw[y * (row + 1)]; for (let i = 0; i < row; i += 1) { const v = raw[y * (row + 1) + 1 + i], l = i >= bpp ? o[y * row + i - bpp] : 0, u = y ? o[(y - 1) * row + i] : 0, c = y && i >= bpp ? o[(y - 1) * row + i - bpp] : 0; let q = 0; if (f === 1) q = l; else if (f === 2) q = u; else if (f === 3) q = (l + u) >> 1; else if (f === 4) { const p = l + u - c, x = Math.abs(p - l), z = Math.abs(p - u), t = Math.abs(p - c); q = x <= z && x <= t ? l : z <= t ? u : c; } o[y * row + i] = v + q; } }
  for (let i = 0; i < w * h; i += 1) a[i] = type === 6 ? o[i * 4 + 3] > 100 : type === 4 ? o[i * 2 + 1] > 100 : type === 3 ? !trns || (trns[o[i]] ?? 255) > 100 : 1;
  return (sheets[name] = { w, h, a });
}
const cuts = new Map();
// A frame as { w, h, ox, oy, on }, with its lowest dot and how wide it is down there.
function frame(name, n) {
  const key = name + n; if (cuts.has(key)) return cuts.get(key); const a = Look.size(name).d; if (!a) { cuts.set(key, null); return null; }
  const [qx, qy, w, h, ox, oy] = a.q[Math.min(n, a.q.length - 1)], im = png(a.s), on = new Uint8Array(w * h); for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) on[j * w + i] = im.a[(qy + j) * im.w + qx + i];
  const f = low({ w, h, ox: ox - a.ax, oy: oy - a.ay, on }); cuts.set(key, f); return f;
}
function low(f) { let y = f.h - 1; for (; y > 0; y -= 1) { let n = 0; for (let i = 0; i < f.w; i += 1) n += f.on[y * f.w + i] ? 1 : 0; if (n > 1) break; } f.low = y; return f; }
const greens = new Map();
const leaf = (a) => { if (!greens.has(a)) greens.set(a, low(a.k ? { w: a.w, h: a.h, ox: -a.ax, oy: -a.ay, on: a.k } : { w: a.w, h: a.h, ox: -(a.w >> 1), oy: 1 - a.h, on: new Uint8Array(a.w * a.h).fill(1) })); return a.k ? greens.get(a) : low({ w: a.w, h: a.h, ox: -(a.w >> 1), oy: 1 - a.h, on: new Uint8Array(a.w * a.h).fill(1) }); };

/* ---------- one room, as it's drawn ---------- */
const view = new V.MapView(document.createElement('canvas'));
let got = null; Look.scene = (ctx, room, t, list) => { got = { room, list }; };
const FLAT = /fountain$|arch|nook\/cuts|nook\/mesa|plate|puddle|sandheap|ladder|raft|boat|flags|chime|curtain|window|banner|washing|steps|buried|float|torch$|bird|lobster|pebble|flower|shell|cave|waterfall|thorn|peek|parcel|slabs|bench|print/;
function laid(run, road, stop, room, p) {
  view.w = p.w * 16 + 48; view.h = p.h * 16 + 48; globalThis.__edge.length = 0; got = null;
  const hero = { x: -9, y: -9, fx: -9, fy: -9, go: 0, dir: 'u', off: true };
  view.draw({ place: p, run, stop, tick: 400, fade: 0, still: true, sparks: [], cam: { x: 0, y: 0 }, unseenBy: () => 0, heroAt: () => [-99, -99], hero, room, road });
  const all = [], X0 = -PX * S, Y0 = -PY * S; // in dots, with nought at the corner of the room itself
  const add = (kind, name, f, x, y, flip, more) => { if (!f) return; const l = flip ? x - f.ox - f.w : x + f.ox; all.push({ kind, name, f, x, y, l: l + X0, t: y + f.oy + Y0, foot: y + f.oy + Y0 + f.low + 1, flip: !!flip, ...more }); };
  for (const [a, x, y, flip] of globalThis.__edge) { const rx = Math.round(x), l = flip ? rx - (a.w - 1 - (a.ax ?? a.w >> 1)) : null, f = leaf(a); add('edge', a.name || 'boulder', f, flip ? l + f.ox + f.w : rx, Math.round(y), flip); }
  for (const q of got.room.low ? got.room.low() : []) if (q.name) add('nook', q.name, frame(q.name, 0), Math.round(q.x * D), Math.round(q.y * D), q.flip, { flat: FLAT.test(q.name) });
  for (const q of got.room.things) { const x = Math.round((q.x + (q.w || 1) / 2) * 16), y = Math.round((q.y + (q.h || 1)) * 16) - 3, a = Look.size(q.name).d; add('thing', q.name, frame(q.name, a && a.acts ? 0 : 0), Math.round(x * D), Math.round(y * D), q.flip, { gx: q.x - PX, gy: q.y - PY, gw: q.w || 1, gh: q.h || 1, flat: FLAT.test(q.name), past: q.gx >= 30 && q.gy >= 25 }); }
  for (const q of got.list) { if (!q.name || q.paint || q.pic) continue; const a = Look.size(q.name).d; if (!a) continue; const who = q.name.startsWith('map/'), n = a.k === 'p' ? 0 * a.f + (a.f > 8 ? 8 : 0) : a.acts ? (a.acts.stand || a.acts.idle || [0])[0] : q.frame || 0; add(who ? 'who' : 'thing', q.name, frame(q.name, n), Math.round(Math.round(q.x) * D), Math.round(Math.round(q.y - (q.up || 0)) * D), a.k !== 'p' && who && q.dir === 'right' ? !q.flip : q.flip, { flat: (q.z || 0) <= -10 || FLAT.test(q.name) || q.grounded, z: q.z || 0 }); }
  const rank = { edge: 0, nook: 1 }; all.sort((a, b) => (rank[a.kind] ?? 2) - (rank[b.kind] ?? 2) || (a.kind === 'nook' ? 0 : a.y + (a.z || 0) * D - b.y - (b.z || 0) * D)); all.forEach((o, i) => { o.i = i + 1; });
  const w = p.w * S, h = p.h * S, own = new Uint16Array(w * h), edge = new Uint16Array(w * h);
  for (const o of all) { const { f } = o; for (let j = Math.max(0, -o.t); j < f.h && o.t + j < h; j += 1) for (let i = Math.max(0, -o.l); i < f.w && o.l + i < w; i += 1) if (f.on[j * f.w + (o.flip ? f.w - 1 - i : i)]) { const n = (o.t + j) * w + o.l + i; own[n] = o.i; if (o.kind === 'edge') edge[n] = o.i; } }
  const steps = new Set((got.room.cliffs || []).flatMap((b) => b.flatMap(([x, t, f]) => Array.from({ length: f - t }, (_, n) => `${x - PX},${t + n - PY}`))));
  return { all, own, edge, w, h, steps, bare: !!got.room.bare };
}
const has = (o, x, y) => { const i = x - o.l, j = y - o.t, { f } = o; return i >= 0 && j >= 0 && i < f.w && j < f.h && !!f.on[j * f.w + (o.flip ? f.w - 1 - i : i)]; };
// What it stands on: the lowest half square of it, as [x, y] dots.
const BASE = 12;
function base(o) { if (o.base) return o.base; const b = []; for (let y = o.foot - Math.min(BASE, Math.ceil(o.f.h * 0.4)); y < o.foot; y += 1) for (let x = o.l; x < o.l + o.f.w; x += 1) if (has(o, x, y)) b.push([x, y]); return (o.base = b); }
const TREE = /^(small|tall|fir|palm)-|^prop\/(tree|fruit|palm)/, LEAFY = /^(small|tall|fir|palm|bush|cactus|crag|boulder|rock)-?|^prop\/(tree|fruit|palm|bush|bigrock|rock)/;
const near = (a, b) => a.l < b.l + b.f.w && b.l < a.l + a.f.w && a.t < b.t + b.f.h && b.t < a.t + a.f.h;

/* ---------- the rules ---------- */
const SHUT = new Set(['#', 'o', 'b', '~', 'S', 'X', 'H', 'K']);
// One dot of the map on an iPhone, in the page's own pixels. A square is twenty-four of them.
const DOT = Kit.grain(390, 844, { real: 3 }) / 3, CSS = S * DOT;
function rules(p, m) {
  const bad = [], say = (rule, who, x, y, more) => bad.push({ rule, who, x: Math.round(x / S * 10) / 10, y: Math.round(y / S * 10) / 10, more });
  const at = (x, y) => (p.t[y] || [])[x] ?? '#', inside = C.INSIDE.has(p.look), outdoors = m.all.some((o) => o.kind === 'edge');
  const stands = m.all.filter((o) => o.kind !== 'edge' && !o.flat), mid = (o) => o.l + o.f.w / 2;
  // 1. two things standing on the same ground, and 2. something standing on the wood or the rocks
  for (const a of stands) {
    if (a.kind === 'nook') continue; const b = base(a); if (!b.length) continue;
    for (const o of stands) { if (o === a || o.kind === 'nook' || (o.name === a.name && /bookcase|table/.test(o.name)) || o.i < a.i && o.kind !== 'edge' || !near(a, o)) continue; const set = new Set(base(o).map(([x, y]) => y * 4096 + x)); let n = 0; for (const [x, y] of b) if (set.has(y * 4096 + x)) n += 1; if (n >= 16 && n >= 0.1 * Math.min(b.length, set.size)) say('two on the same ground', `${a.name} + ${o.name}`, mid(a), a.foot, n); }
    if (outdoors && !a.past) { let n = 0; for (const [x, y] of b) if (x >= 0 && y >= 0 && x < m.w && y < m.h && m.edge[y * m.w + x]) n += 1; if (n >= 0.2 * b.length) say('stands on the wood or the rocks', a.name, mid(a), a.foot, Math.round(n / b.length * 100)); }
    // 3. drawn over something that's in front of it: the wood is painted first, whoever stands behind it
    if (outdoors && (a.gx === undefined || (a.gx >= 0 && a.gy >= 0 && a.gx < p.w && a.gy < p.h))) { let n = 0; for (let y = Math.max(0, a.t); y < Math.min(m.h, a.foot); y += 1) for (let x = Math.max(0, a.l); x < Math.min(m.w, a.l + a.f.w); x += 1) { const e = m.edge[y * m.w + x]; if (e && m.all[e - 1].y > a.y + 6 && has(a, x, y)) n += 1; } if (n >= 40) say('drawn over what is in front of it', a.name, mid(a), a.foot, n); }
  }
  // 4. a trunk that starts on somebody's crown
  for (const o of m.all) {
    if (!TREE.test(o.name)) continue; const cx = Math.round(mid(o)), y = o.foot; if (cx < 6 || cx > m.w - 6 || y < 8 || y > m.h - 12) continue;
    let seen = 0, all = 0; for (let j = y - 5; j < y; j += 1) for (let i = cx - 6; i <= cx + 6; i += 1) if (has(o, i, j)) { all += 1; if (m.own[j * m.w + i] === o.i) seen += 1; }
    if (all < 6 || seen < all * 0.5) continue; let crown = 0; const under = new Map();
    for (let j = y + 1; j < y + 8; j += 1) for (let i = cx - 5; i <= cx + 5; i += 1) { const e = m.own[j * m.w + i]; if (!e || e === o.i) continue; const q = m.all[e - 1]; if (LEAFY.test(q.name) && q.y > o.y && j < q.t + q.f.h * 0.6) { crown += 1; under.set(q.name, 1); } }
    if (crown >= 0.55 * 77) say('trunk starts on a crown', `${o.name} on ${[...under.keys()].join(', ')}`, cx, y, crown);
  }
  // 5. past the edge of the room
  for (const o of stands) if (o.kind !== 'nook' && !o.past) { let n = 0, all = 0; for (let j = 0; j < o.f.h; j += 1) for (let i = 0; i < o.f.w; i += 1) if (has(o, o.l + i, o.t + j)) { all += 1; const x = o.l + i; if (x < 0 || x >= m.w || o.t + j >= m.h) n += 1; } if (n > 0.15 * all) say('past the edge of the room', o.name, mid(o), o.foot, Math.round(n / all * 100)); }
  // 6. ground you can walk on, hidden under the wood; and ground that looks open and isn't
  if (outdoors) for (let y = 2; y < p.h - 1; y += 1) for (let x = 0; x < p.w; x += 1) {
    const k = at(x, y); let n = 0; for (let j = 0; j < S; j += 1) for (let i = 0; i < S; i += 1) if (m.edge[(y * S + j) * m.w + x * S + i]) n += 1; const v = n / (S * S);
    if ([".", ":", ",", ";"].includes(k) && v > 0.5) say('walkable square hidden by the wood', k, x * S + 12, y * S + 12, Math.round(v * 100)); if (k === '#' && v < 0.12 && !m.steps.has(`${x},${y}`) && !m.bare && !m.all.some((o) => o.gx === x && o.gy === y) && !(p.stray || []).some(([a, b]) => a === x && b === y)) say('looks open and is shut', k, x * S + 12, y * S + 12, Math.round(v * 100));
  }
  // 7. wells, ways and chests want clear ground
  const taken = (x, y) => SHUT.has(at(x, y)) || p.things.some((o) => !o.flat && !o.off && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) || p.people.some((o) => !o.off && o.x === x && o.y === y);
  for (const l of Object.values(p.links)) {
    if (l.name === 'well') { let n = 0; for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) if ((i || j) && taken(l.x + i, l.y + j)) n += 1; if (n) say('a well without its ground', `well, ${n} of 8 squares taken`, l.x * S + 12, l.y * S + 24, n); }
    else if (l.name !== 'gap') { const n = Math.min(...[1, -1].map((d) => [1, 2].filter((k) => taken(l.x, l.y + d * k)).length)); if (n) say('a way without clear ground in front', l.name, l.x * S + 12, l.y * S + 24, n); }
    const w = CSS, h = (l.h || 1) * CSS; if (Math.min(w, h) < 48) say('a way that is small to tap', `${l.name}, ${Math.round(w)} by ${Math.round(h)}`, l.x * S + 12, l.y * S + 24);
  }
  for (const e of p.exits) { let n = 0; for (let i = 0; i < (e.w || 1); i += 1) for (const d of [1, 2]) if (taken(e.x + i, e.y + d)) n += 1; if (n) say('a way without clear ground in front', 'way on', (e.x + (e.w || 1) / 2) * S, e.y * S + 24, n); const w = (e.w || 1) * CSS, h = 2 * CSS; if (Math.min(w, h) < 48) say('a way that is small to tap', `way on, ${Math.round(w)} by ${Math.round(h)}`, (e.x + (e.w || 1) / 2) * S, e.y * S + 24); }
  for (const o of p.things) if (['chest', 'hum-chest', 'sign', 'lever'].includes(o.name) && taken(o.x, o.y + 1)) say('a chest or sign shut in at the front', o.name, o.x * S + 12, o.y * S + 24);
  // 8. creatures that go through something on their rounds
  let foes = 0, steps = 0, hits = 0;
  for (const f of p.foes) {
    if (f.watcher || f.state === 'lurk') continue; const me = m.all.find((o) => o.kind === 'who' && o.name === V.mapName(f.seems || f.lead) && Math.abs(o.y / S - PY - f.y - 1) < 0.3 && Math.abs(o.x / S - PX - f.x - 0.5) < 1.6) || m.all.find((o) => o.name === 'map/skeleton-club' && Math.abs(o.y / S - PY - f.y - 1) < 0.3); if (!me || me.flat) continue; foes += 1;
    let [x, y] = [f.x, f.y]; const spots = [[0, 0]], FACE = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] };
    for (let n = 0; n < 2 * (f.round || []).length && n < 80; n += 1) { const c = f.round[n % f.round.length]; if (!FACE[c] || C.solid(p, x + FACE[c][0], y + FACE[c][1]) || C.personAt(p, x + FACE[c][0], y + FACE[c][1])) continue; spots.push([x + FACE[c][0] / 2 - f.x, y + FACE[c][1] / 2 - f.y]); x += FACE[c][0]; y += FACE[c][1]; spots.push([x - f.x, y - f.y]); }
    const seen = new Set(), what = new Map(); let hit = 0;
    // Indoors the game keeps a wide one a little off the wall (mapview.js).
    const half = Math.min(24, Look.size(me.name).w * 0.36), stood = (gx) => { const v = Math.round((gx + PX) * 16 + 8); return inside ? Math.max((PX + 1) * 16 + half - 2, Math.min((PX + p.w - 1) * 16 - half + 2, v)) : v; };
    const b = base(me), rest = stands.filter((o) => o !== me && o.kind === 'thing');
    for (const [dx, dy] of spots) { const key = dx + ',' + dy; if (seen.has(key)) continue; seen.add(key); steps += 1; const [X, Y] = [Math.round((stood(f.x + dx) - stood(f.x)) * D), dy * S]; let bad1 = false;
      for (const o of rest) { if (o.l > me.l + X + me.f.w || o.l + o.f.w < me.l + X || Math.abs(o.foot - me.foot - Y) > BASE) continue; o.set ||= new Set(base(o).map(([i, j]) => j * 4096 + i)); let n = 0; for (const [i, j] of b) if (o.set.has((j + Y) * 4096 + i + X)) n += 1; if (n >= 16) { bad1 = true; what.set(o.name, 1); } }
      if (outdoors) { let n = 0; for (const [i, j] of b) { const u = i + X, v = j + Y; if (u < 0 || u >= m.w || (v >= 0 && v < m.h && m.edge[v * m.w + u])) n += 1; } if (n > 0.2 * b.length) { bad1 = true; what.set('the wood', 1); } }
      else { let n = 0; for (const [i, j] of b) if (['#', 'K'].includes(at(Math.floor((i + X) / S), Math.floor((j + Y) / S)))) n += 1; if (n > 0.3 * b.length) { bad1 = true; what.set('a wall', 1); } }
      if (bad1) hit += 1; }
    if (hit) { hits += 1; say('a creature goes through something', `${me.name} through ${[...what.keys()].join(', ')}`, mid(me), me.foot, `${hit} of ${seen.size} spots`); }
  }
  return { bad, foes, hits };
}

/* ---------- all of them ---------- */
const WORDS = ['marble', 'pond', 'button', 'lantern', 'thistle', 'gravel', 'copper', 'willow'];
const seedOf = (n) => n < WORDS.length ? WORDS[n] : `road${n}`;
function* rooms(seed) { const run = Run.beginRun({ seed, mode: 'normal', who: 'her', bag: 'none' }); run.w = { word: seed, flags: {}, birds: 0, stats: {}, map: 0 }; const road = Road.plan(run); let n = 0; for (const stop of road.rows.flat()) { run.step = stop.step; const room = Road.room(run, road, stop); for (const [k, p] of Object.entries(room.floors)) yield { run, road, stop, room, k, p, n }; n += 1; } }
if (one) {
  const [seed, n, k = 'main'] = one; for (const r of rooms(seed)) if (r.n === +n && r.k === k) { const m = laid(r.run, r.road, r.stop, r.room, r.p), q = rules(r.p, m); console.log(r.stop.name, r.p.look, r.p.w, 'by', r.p.h); for (const b of q.bad) console.log(`${b.rule}: ${b.who} at ${b.x}, ${b.y}${b.more !== undefined ? ` (${b.more})` : ''}`);
    if (picture) { const o = Buffer.alloc(m.w * m.h * 3); for (let i = 0; i < m.w * m.h; i += 1) { const e = m.own[i], v = e * 2654435761 >>> 0; o[i * 3] = e ? 60 + (v & 127) : 20; o[i * 3 + 1] = e ? 60 + ((v >> 8) & 127) : 20; o[i * 3 + 2] = e ? 60 + ((v >> 16) & 127) : 20; } fs.writeFileSync(picture, Buffer.concat([Buffer.from(`P6\n${m.w} ${m.h}\n255\n`), o])); } }
} else {
  const size = {}, by = {}, place = {}, ex = {}, t0 = Date.now(); let count = 0, clean = 0, foes = 0, hits = 0, whom = {};
  for (let s = FROM; s < FROM + MANY; s += 1) for (const r of rooms(seedOf(s))) {
    const m = laid(r.run, r.road, r.stop, r.room, r.p), q = rules(r.p, m); if (sizes) for (const o of m.all) { const b = base(o), xs = b.map((v) => v[0]), e = (size[o.name] ||= { kind: o.kind, w: o.f.w, h: o.f.h, foot: b.length ? Math.max(...xs) - Math.min(...xs) + 1 : 0, code: {}, n: 0, in: {} }); e.n += 1; e.in[r.p.look] = 1; if (o.gw) e.code[`${o.gw}x${o.gh}`] = 1; } const where = r.stop.type === 'town' ? 'camps' : r.p.under && r.k === 'well' ? 'wells' : r.p.look; count += 1; place[where] ||= { rooms: 0, clean: 0 }; place[where].rooms += 1; foes += q.foes; hits += q.hits; if (!q.bad.length) { clean += 1; place[where].clean += 1; }
    for (const b of q.bad) { (by[b.rule] ||= { all: 0, rooms: new Set() }).all += 1; by[b.rule].rooms.add(`${s}.${r.n}.${r.k}`); place[where][b.rule] = (place[where][b.rule] || 0) + 1; const w = `${b.rule}|${b.who.replace(/-\d+/g, '').replace(/ on .*/, '')}`; whom[w] = (whom[w] || 0) + 1; ex[b.rule] ||= []; if (ex[b.rule].length < 400) ex[b.rule].push([seedOf(s), r.n, r.k, r.stop.name, b.who, b.x, b.y, b.more]); }
    r.room.floors = null;
  }
  const res = { rooms: count, clean, foes, hits, seconds: Math.round((Date.now() - t0) / 1000), rules: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, { faults: v.all, rooms: v.rooms.size }])), place, whom: Object.fromEntries(Object.entries(whom).sort((a, b) => b[1] - a[1]).slice(0, 120)), examples: ex };
  if (sizes) fs.writeFileSync(sizes, JSON.stringify(size)); if (out) fs.writeFileSync(out, JSON.stringify(res)); console.log(`${count} rooms from ${MANY} roads, ${clean} without a fault; ${hits} of ${foes} creatures go through something; ${res.seconds} seconds`); console.table(res.rules); console.table(place);
}
process.exit(0);
