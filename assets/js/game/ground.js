// The Long Road to Dawnspire: the ground, in clean dithered dots (places.js has the rules).
// Few tones to a surface, the ordered checker where two of them meet, hard round shapes laid over the walking grid.
import { heap } from "./places.js?v=k3";

export const T = 16;
const hex = (s) => [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
export function rnd(seed) { let a = 2166136261; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(xi, yi, s) * (1 - a) + hash(xi + 1, yi, s) * a) * (1 - b) + (hash(xi, yi + 1, s) * (1 - a) + hash(xi + 1, yi + 1, s) * a) * b; }
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4, d = this.d; if (a >= 255) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } else { const k = a / 255; d[i] += (c[0] - d[i]) * k; d[i + 1] += (c[1] - d[i + 1]) * k; d[i + 2] += (c[2] - d[i + 2]) * k; d[i + 3] = Math.max(d[i + 3], a); } }
  get(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
}
// ---- colours of each place.
// floor: light, main, dark. mark: the little repeated shapes. path: main, grain, grain, edge. edge: outline, then dark to light.
// water: deep, main, light, foam, bank. kind: how the floor's laid. wall: what a front looks like.
const L = {
  wick: { floor: ['a4cc68', '8fbc5e', '7bb056'], mark: ['5da24e', 'bcd26c'], path: ['e3cf98', 'd2b57e', 'b8945e', '9a7446'], edge: ['1e4534', '2b5c46', '3e7f45', '5da24e', '8fbc5e', 'bcd26c'], leafy: 1, water: ['2e62a7', '3f7cbe', '5e9ed4', 'dfeef6', '7c6448'], hide: ['2b5c46', '3e7f45', '5da24e', '8fbc5e', 'bcd26c'], bloom: ['lkl', 'kJk', 'IGI', 'tAt'] },
  desert: { floor: ['f8dca4', 'f0cc8c', 'e6bb78'], mark: ['d29c5c', 'fff0c4'], path: ['dda868', 'cf9656', 'b87c48', '9c6440'], edge: ['5c2c38', '8c4840', 'b4644a', 'd8885a', 'eeb074', 'fcd498'], water: ['1f7c98', '2f9cae', '64c4c0', 'e4fcec', 'a87448'], hide: ['7c5c34', 'a88040', 'cca850', 'e8cc6c', 'fcecA0'], bloom: ['IGI'], kind: 'sand' },
  seaside: { floor: ['fdeac0', 'f6dcaa', 'ebca92'], mark: ['d4ac78', 'fffbe4'], path: ['e6c08c', 'd6a870', 'c08e58', 'a87850'], edge: ['4c2440', '84405c', 'b8646c', 'e08c7c', 'f8bc94', 'ffdcb0'], grassTop: ['3e7f45', '8fbc5e', 'bcd26c'], water: ['2470b4', '3490cc', '68c0dc', 'f0fcfc', 'c49c70'], damp: ['e8c896', 'd8b07c', 'c89c6c'], shore: 1, hide: ['2c6460', '4c8c68', '7cb478', 'b0d490', 'e0ecb0'], bloom: ['lkl', 'tAt'], kind: 'sand' },
  cave: { floor: ['4c68a0', '405a92', '354c80'], mark: ['283c6c', '6c90c4'], path: ['5474ac', '486498', '3c5488', '24386c'], edge: ['0d1747', '1c2c60', '2c447c', '40609c', '6088bc', '9cc4e4'], water: ['145c90', '1f80ac', '48b4c8', 'c0f8f0', '1c2c60'], hide: ['1c3c6c', '2c5c90', '4488ac', '70b8c8', 'b4ece4'], bloom: [], kind: 'rock' },
  forest: { floor: ['70a45c', '5e9454', '4f844e'], mark: ['34644a', '94bc68'], path: ['b89466', 'a47e54', '8a6646', '5c4434'], edge: ['10282c', '1a3f3c', '28584a', '3e7452', '5c945a', '90b868'], leafy: 1, woods: 1, water: ['1f5c80', '2f7c94', '54a8a4', 'c8f0dc', '4c4c34'], hide: ['1a3f3c', '28584a', '3e7452', '6ca05c', 'a8c870'], bloom: ['lkl', 'tAt'] },
  field: { floor: ['dcd47c', 'ccc46c', 'b8b45c'], mark: ['98984c', 'f0e498'], path: ['e4c48c', 'd0a870', 'b48854', '94683f'], edge: ['26382c', '43582f', '667c38', '8a9c44', 'b2ba54', 'dcd87c'], leafy: 1, round: 12, water: ['3470ac', '4890c4', '78b8dc', 'e4f4f4', '7c6448'], hide: ['8c5c30', 'b8843c', 'dcac48', 'f4cc64', 'fff0a4'], bloom: ['IGI', 'lkl', 'kJk', 'tAt'] },
  halls: { floor: ['8c8898', '7e7a8c', '706c7e'], mark: ['565264', 'a4a0b0'], path: ['a8344a', '942c44', 'c04c58', '641c34'], edge: ['1c1a26', '35323f', '4c4957', '6c6878', '8f8b9d', 'b9b4c4'], water: ['34549c', '4874b4', '78a4d0', 'dcecf8', '4c4957'], hide: ['2c4438', '3c6448', '588c58', '80b46c', 'b0d488'], bloom: [], kind: 'flags', wall: 'brick' },
  cellars: { floor: ['7c88a4', '6c7894', '5e6984'], mark: ['464f6c', '98a4bc'], path: ['8c98b0', '7c88a4', '6c7894', '464f6c'], edge: ['181c38', '2c3454', '465070', '66728f', '8f9cb2', 'c0c8d4'], water: ['147478', '249890', '54c4ac', 'c8fce4', '343c5c'], hide: ['2c4c48', '446c54', '689464', '94b878', 'c4dc98'], bloom: [], kind: 'flags', wall: 'brick' },
  spire: { floor: ['5c5480', '4e466f', '423b60'], mark: ['2e284a', '8478ac'], path: ['3c4c98', '324084', '4c60b0', '1c2454'], edge: ['100c2c', '201a40', '342c5a', '4c4278', '6c60a0', 'a498d0'], water: ['1c2c6c', '2c4490', '5074bc', 'b4d0f0', '201a40'], hide: ['28204c', '3c3070', '5c4c94', '8474b8', 'b8a8dc'], bloom: [], kind: 'flags', wall: 'brick' },
};
L.ruins = { ...L.desert, floor: ['d4ac84', 'c49a72', 'b48860'], mark: ['94684c', 'e8c8a0'], edge: ['3c2034', '64383c', '90584c', 'b88064', 'dcac80', 'f8d8a4'], kind: 'flags', wall: 'brick' };
// Home, pale and polished; and a temple for every place on the road, in its colours.
L.palace = { ...L.halls, floor: ['b4bac8', 'a6adbe', '979fb2'], mark: ['747c94', 'ccd2de'], path: ['4a70c4', '3c5cac', '6488d4', '24387c'], edge: ['1c2030', '3c4258', '5c647c', '8088a0', 'a8b0c4', 'dce0ec'], kind: 'flags' };
L['temple-forest'] = { ...L.spire, floor: ['84a47c', '74946e', '628260'], mark: ['3f5c4a', 'a4c08c'], path: ['5e9454', '4f844e', '70a45c', '34644a'], edge: ['0c1c1c', '1c3430', '34584a', '567a62', '7ca47c', 'a8c490'], water: ['1f5c80', '2f7c94', '54a8a4', 'c8f0dc', '34584a'], kind: 'flags' };
L['temple-wardens'] = { ...L.spire, floor: ['6c7888', '606c7e', '546072'], mark: ['384254', '8c9cb0'], path: ['2c4c8c', '244078', '3c64a8', '142448'], edge: ['080c18', '141c30', '26324a', '3c4c64', '5c7490', '8ca4c0'], kind: 'flags' };
L['temple-desert'] = { ...L.ruins, floor: ['ecc48c', 'deb078', 'cc9860'], mark: ['a4704c', 'fce0a4'], kind: 'flags' };
L['temple-seaside'] = { ...L.spire, floor: ['8cb4bc', '7ca4b0', '6890a0'], mark: ['406880', 'b4d8d4'], path: ['d88478', 'c47068', 'e89c8c', '8c4c50'], edge: ['0c1c34', '1c3450', '305470', '4c788c', '7cacb4', 'b4d8d4'], water: ['1c6494', '2c88b0', '5cbcc8', 'e4fcf8', '4c788c'], kind: 'flags' };
L['temple-field'] = { ...L.spire, floor: ['d8b86c', 'c8a45c', 'b48c4c'], mark: ['84602c', 'f0dc94'], path: ['a83c34', '8c3028', 'c04c40', '5c2420'], edge: ['1c180c', '3c2c14', '64481f', '94702f', 'c49c4c', 'f0d078'], water: ['3470ac', '4890c4', '78b8dc', 'e4f4f4', '84602c'], kind: 'flags' };
const BLOOM = { l: 'fdfdff', k: 'f2cf6b', J: 'e8893a', I: 'f0a3a3', G: 'd9534a', t: 'dfeef6', A: '4a66d0' };
export const LOOKS = Object.fromEntries(Object.entries(L).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([a, v]) => [a, Array.isArray(v) && a !== 'bloom' ? v.map((q) => hex(q.toLowerCase())) : v]))]));
const SOLID = { edge: 1, wall: 1 };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 16;
// The small shapes that repeat: 1 is the dark one, 2 the light one.
const MARKS = { lawn: [['...2...2...', '2...2..2..2', '.2.22.22.2.', '..2322322..', '.133323331.', '..1133311..', '...11111...'], ['..2..2..', '2..2.2.2', '.23222..', '.133331.', '..1111..'], ['....2..2....', '.2..2.2...2.', '..2.2222.2..', '2.23223222.2', '.1332332331.', '..11333311..', '...111111...']], sand: [['....2222...', '.222.......', '.....1111..', '.1111......'], ['...222..', '222.....', '...1111.', '111.....'], ['.....111', '..111...', '11......']], rock: [['.11..', '1..1.', '....1'], ['11', '.1'], ['.22', '2..']], flags: [['1.1', '.1.']], boards: [] };
// room: { w, h, area, seed, grid: [[kind,...],...], things: [{name,x,y}] }
// The sea by how far out it is, in tiles: pale over the sand, then deeper in bands that thin into each other. x and y from the room's own corner.
const SEA = ['68c0dc', '3490cc', '2470b4', '1c5c9e'].map(hex);
export function seaAt(d, x, y) {
  const u = d + Math.sin(x / 19 + y / 27) * 0.26 + Math.sin(y / 11 - x / 31) * 0.2, v = u < 0.5 ? 0 : u < 1.3 ? (u - 0.5) / 0.8 : u < 2 ? 1 : u < 3.2 ? 1 + (u - 2) / 1.2 : u < 4 ? 2 : Math.min(2.6, 2 + (u - 4) / 2.4), n = Math.floor(v);
  return SEA[Math.min(3, n + (v - n > dith(x, y) + 0.5 ? 1 : 0))];
}
// How many tiles out from the nearest bit of land each tile of sea is. sea(x, y): is it.
export function offshore(w, h, sea) {
  const D = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_2, x) => (sea(x, y) ? 9 : 0)));
  for (let n = 1; n < 7; n++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[y][x] === 9) { let near = 0; for (let j = -1; j <= 1 && !near; j++) for (let i = -1; i <= 1; i++) if ((D[y + j] || [])[x + i] === n - 1) { near = 1; break; } if (near) D[y][x] = n; }
  return D.map((r) => r.map((v) => (v === 9 ? 7 : v)));
}
export function paintGround(room, look = LOOKS[room.area] || LOOKS.wick) {
  const W = room.w * T, H = room.h * T, p = new Px(W, H), R = rnd((room.seed || 'x') + room.area), S = Math.floor(R() * 9999);
  const kind = (x, y) => room.grid[Math.max(0, Math.min(room.h - 1, y))][Math.max(0, Math.min(room.w - 1, x))];
  const laid = look.kind || 'lawn', brick = look.wall === 'brick', soft = brick ? 0 : 1;
  // How much of a kind a dot belongs to: smooth between the middles of the squares, so corners come out round.
  const field = (test, wob = 0.16, sc = 13, firm = 0) => { const c = []; for (let y = -1; y <= room.h; y++) { c.push([]); for (let x = -1; x <= room.w; x++) c[y + 1].push(test(kind(x, y), x, y) ? 1 : 0); }
    const f = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const gx = (x + 0.5) / T + 0.5, gy = (y + 0.5) / T + 0.5, i = Math.floor(gx), j = Math.floor(gy), u = gx - i, v = gy - j; const a = c[j][i], b = c[j][i + 1] ?? a, d = (c[j + 1] || c[j])[i], e = (c[j + 1] || c[j])[i + 1] ?? d; let q = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v + (wob ? (noise(x / sc, y / sc, S) - 0.5) * wob : 0);
      // What you can't walk on keeps to its own squares: it may round a corner, but only just.
      if (firm) { const cx = Math.floor(x / T), cy = Math.floor(y / T), on = (m, n) => (c[n + 1] || c[cy + 1])[m + 1] ?? 0; if (!on(cx, cy)) { const [l, r, t, o] = [on(cx - 1, cy) ? x % T : 9, on(cx + 1, cy) ? 15 - (x % T) : 9, on(cx, cy - 1) ? y % T : 9, on(cx, cy + 1) ? 15 - (y % T) : 9]; q -= firm * Math.min(1, Math.min(l, r, t, o) / 3); } }
      f[y * W + x] = q; } return f; };
  const square = (test) => { const f = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f[y * W + x] = test(kind(Math.floor(x / T), Math.floor(y / T))) ? 1 : 0; return f; };
  const at = (f, x, y) => { x = Math.floor(x); y = Math.floor(y); return f[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))]; };
  const tone = (x, y, v, tones, k = 1) => tones[Math.max(0, Math.min(tones.length - 1, Math.floor(v * tones.length + dith(x, y) * k)))];
  const stamp = (rows, x, y, dark, light) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') p.set(x + i, y + j, r[i] === '1' ? dark : r[i] === '3' ? F[1] : light); });
  const F = look.floor, [mk, ml] = look.mark, P = look.path, Q = look.water, E = look.edge;
  // ---- floor: wide flat patches, and the checker where two meet
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = tone(x, y, (noise(x / 46, y / 30, S + 5) - 0.18) * 1.5, F, 0.95);
    if (laid === 'sand') { // dunes: a crisp crest, and the shade running out behind it, one way for the whole place
      const sw = (x * 0.42 + y + (noise(x / 58, y / 44, S + 2) - 0.5) * 74) / 58, u = sw - Math.floor(sw), n = Math.floor(sw), a = Math.max(0, Math.min(1, (noise(x / 40 + n * 7, y / 60, S + 3) - 0.42) * 5));
      const v = 0.42 + ((u < 0.1 ? 0.05 : u < 0.16 ? 0.95 : 0.95 - (u - 0.16) * 0.9) - 0.42) * a; c = tone(x, y, v, [F[0], F[1], F[1], F[2]], 0.9);
      if (a > 0.5 && u >= 0.1 && u < 0.1 + 1.2 / 58) c = mk;
    } else if (laid === 'lawn') { const g = hash(x, y, S); if (g > 0.972) c = ml; }
    else if (laid === 'boards') { const r = Math.floor(y / 8), q = (x + r * 23) % 48; c = tone(x, y, 0.5 + (hash(Math.floor((x + r * 23) / 48), r, S) - 0.5) * 0.7, F, 0.8); if (y % 8 === 7 || q === 0) c = mk; else if (y % 8 === 0) c = F[0]; }
    else if (laid === 'flags') { const r = Math.floor(y / 12), o = (r % 2) * 9, i = (x + o) % 18, j = y % 12, v = hash(Math.floor((x + o) / 18), r, S); c = tone(x, y, 0.5 + (v - 0.5) * 0.5 + (i / 18 + j / 12 - 1) * 0.22, F, 1); if (j === 11 || i === 17) c = mk; }
    p.set(x, y, c);
  }
  const path = field((k) => k === 'path' || k === 'pier', 0.14 * soft), water = field((k) => k === 'water', 0.14, 13, 0.14), solid = brick ? square((k) => SOLID[k]) : field((k) => SOLID[k], look.leafy ? 0.22 : 0.14, look.leafy ? 9 : 14, look.leafy ? 0.2 : 0.14), hide = field((k) => k === 'hide', 0.2, 8), wet = field((k) => k === 'wet' || k === 'water', 0.12);
  const pier = (x, y) => kind(Math.floor(x / T), Math.floor(y / T)) === 'pier';
  const edgy = [];
  const free = (x, y) => at(path, x, y) < 0.36 && at(water, x, y) < 0.3 && at(solid, x, y) < 0.34 && at(solid, x, y - 6) < 0.34 && at(hide, x, y) < 0.4 && at(wet, x, y) < 0.3;
  // grass and pebbles creeping over the edge of the path
  if (laid === 'lawn') for (let y = 3; y < H - 3; y += 1) for (let x = 3; x < W - 3; x += 1) { const v = at(path, x, y); if (v > 0.44 && v < 0.5 && hash(x, y, S + 14) > 0.93) edgy.push([x, y]); }
  // little marks, one to a patch and never in rows
  if (laid === 'lawn') for (let k = 0; k < (W * H) / 1900; k++) { const x0 = R() * W, y0 = R() * H, e = Math.max(at(path, x0, y0), at(solid, x0, y0), at(water, x0, y0), at(solid, x0, y0 - 10)); if (e < 0.05 && R() < 0.7) continue; for (let q = 0; q < 1 + R() * 3; q++) { const m = MARKS.lawn[Math.floor(R() * 3)], x = Math.floor(x0 + (R() - 0.5) * 26), y = Math.floor(y0 + (R() - 0.5) * 14); if (free(x, y) && free(x + m[0].length, y + 4) && free(x + 4, y + 7)) stamp(m, x, y, mk, ml); } }
  const set = laid === 'lawn' ? [] : MARKS[laid]; if (set.length) { const gx = laid === 'sand' ? 40 : 34, gy = laid === 'sand' ? 24 : 26; for (let j = 0; j * gy < H; j++) for (let i = 0; i * gx < W; i++) if (R() < (laid === 'flags' ? 0.12 : 0.62)) { const m = set[Math.floor(R() * set.length)], x = Math.floor((i + 0.1 + R() * 0.7) * gx), y = Math.floor((j + 0.1 + R() * 0.7) * gy); if (free(x, y) && free(x + m[0].length, y + 2)) stamp(m, x, y, mk, ml); } }
  // ---- wet sand, path, water
  const wmask = new Uint8Array(W * H), gw = Math.ceil(W / T), gh = Math.ceil(H / T), out = look.shore && offshore(gw, gh, (x, y) => kind(x, y) === 'water');
  const depth = (x, y) => { const a = Math.max(0, (x + 0.5) / T - 0.5), b = Math.max(0, (y + 0.5) / T - 0.5), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, i1 = Math.min(gw - 1, i + 1), j1 = Math.min(gh - 1, j + 1); return (out[j][i] * (1 - u) + out[j][i1] * u) * (1 - v) + (out[j1][i] * (1 - u) + out[j1][i1] * u) * v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const we = at(wet, x, y); if (we > 0.3 && dith(x, y) + 0.5 < (we - 0.3) * 5) p.set(x, y, look.damp ? tone(x, y, (we - 0.3) * 1.3, look.damp, 0.9) : laid === 'sand' ? P[0] : F[2]);
    if (at(path, x, y) > 0.5 && !pier(x, y)) {
      const up = at(path, x, y - 1) <= 0.5, dn = at(path, x, y + 1) <= 0.5; let c;
      if (look.planks) { const m = y % 6, n = Math.floor(y / 6), q = (x + n * 13) % 26; c = m === 5 || q === 0 ? P[3] : tone(x, y, hash(Math.floor((x + n * 13) / 26), n, S), [P[0], P[1]], 0.8); }
      else if (brick) { const e = at(path, x, y - 3) <= 0.5 || at(path, x, y + 3) <= 0.5 || at(path, x - 3, y) <= 0.5 || at(path, x + 3, y) <= 0.5; c = e ? P[2] : (x + y) % 8 === 0 && (x - y) % 8 === 0 ? P[2] : P[0]; }
      else { const g = hash(x, y, S + 4); c = g > 0.955 ? P[2] : g > 0.88 ? P[1] : P[0]; }
      p.set(x, y, up ? P[3] : dn ? P[2] : c);
    }
    const v = at(water, x, y); if (v <= 0.5) continue; wmask[y * W + x] = 1;
    let bank = 0; for (let k = 1; k <= 6; k++) if (at(water, x, y - k) <= 0.5) { bank = k; break; }
    const foam = at(water, x, y + 1) <= 0.5 || at(water, x - 1, y) <= 0.5 || at(water, x + 1, y) <= 0.5;
    if (look.shore) { // the sea: a white edge that comes and goes, a line of it further out, then deeper and deeper
      const e = v + (noise(x / 9, y / 5, S + 12) - 0.5) * 0.1, sd = seaAt(depth(x, y), x, y); p.set(x, y, e < 0.56 ? Q[3] : e < 0.62 ? Q[2] : e < 0.655 && noise(x / 14, 2, S) > 0.36 ? Q[3] : sd); continue;
    }
    p.set(x, y, bank && bank < 4 ? (bank === 1 ? P[3] : Q[4]) : foam ? Q[3] : bank && dith(x, y) > (bank - 5) * 0.4 ? Q[0] : tone(x, y, Math.min(0.99, 1.62 - v * 1.6), [Q[0], Q[1], Q[2]], 1));
  }
  for (let j = 0; j * 13 < H; j++) for (let i = 0; i * 26 < W; i++) { const x = Math.floor((i + R()) * 26), y = Math.floor((j + R()) * 13); if (at(water, x, y) > 0.75 && at(water, x + 7, y) > 0.75) { for (let k = 0; k < 5; k++) p.set(x + k, y, Q[2]); for (let k = 2; k < 8; k++) p.set(x + k, y + 1, Q[2]); } }
  for (const [x, y] of edgy) stamp(['2..2.', '.22.2', '.333.', '1.1.1'], x - 2, y - 2, mk, F[0]);
  // ---- what can't be walked on: a top, a lip, and a front you can see. Hedges and woods are heaps of leaves.
  const FH = brick ? 14 : 17, woods = look.leafy ? heap(W, H, (x, y) => at(solid, x, y), { r: look.woods ? 13 : look.round || 9, seed: S % 97, calm: 1, lift: (x, y) => { let k = 1; while (k < 9 && at(solid, x, y + k) > 0.5) k++; let u = 1; while (u < 7 && at(solid, x, y - u) > 0.5) u++; return (k < 9 ? -0.3 + k * 0.03 : 0) + (u < 7 ? 0.16 : 0); } }) : null;
  const inS = woods ? (x, y) => y >= H || woods[Math.max(0, y) * W + Math.max(0, Math.min(W - 1, x))] >= 0 : (x, y) => y >= H ? true : at(solid, x, y) > 0.5;
  // For the checks: which dots are drawn as something you can't stand on (tools/dawnspire-rooms/steps.mjs).
  if (room.probe) { const m = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = inS(x, y) ? 1 : wmask[y * W + x] ? 2 : 0; return { mask: m, W, H }; }
  // A strip of rock with ground above it and ground below it is a step up: all of it is the front, and the ground above ends at its lip.
  const STEP = 52, riser = (x, y) => { let u = 1; while (u < STEP && inS(x, y - u)) u++; if (u >= STEP || y - u < 0) return 0; let d = 1; while (u + d <= STEP && inS(x, y + d)) d++; return u + d <= STEP && y + d < H ? [u, d] : 0; };
  // A bit of clifftop too small to stand on is rock all over. With grass on it, it looked like a doorway.
  let slim = null;
  if (!brick && !woods && look.grassTop) {
    const top = new Uint8Array(W * H); slim = new Uint8Array(W * (H + 1));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!inS(x, y)) continue; let f = 0; for (let k = 1; k <= FH; k++) if (!inS(x, y + k)) { f = 1; break; } if (!f && !riser(x, y)) top[y * W + x] = 1; }
    const lump = new Int32Array(W * H);
    for (let i = 0; i < W * H; i++) if (top[i] === 1) { let n = 0, m = 1, edge = 0; lump[0] = i; top[i] = 2; while (n < m) { const q = lump[n++], x = q % W; if (x === 0 || x === W - 1 || q < W || q >= W * (H - 1)) edge = 1; if (x > 0 && top[q - 1] === 1) { top[q - 1] = 2; lump[m++] = q - 1; } if (x < W - 1 && top[q + 1] === 1) { top[q + 1] = 2; lump[m++] = q + 1; } if (q >= W && top[q - W] === 1) { top[q - W] = 2; lump[m++] = q - W; } if (q < W * (H - 1) && top[q + W] === 1) { top[q + W] = 2; lump[m++] = q + W; } } if (m < 1500 && !edge) for (let k = 0; k < m; k++) slim[lump[k]] = 1; }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inS(x, y)) { let d = 0; for (let k = 1; k <= 6; k++) if (inS(x - (k >> 1), y - k)) { d = k; break; } if (d && dith(x, y) > (d - 4.5) / 4) p.set(x, y, at(path, x, y) > 0.5 ? P[2] : laid === 'lawn' ? mk : at(water, x, y) > 0.5 ? Q[0] : mk); continue; }
    if (woods) { p.set(x, y, E[woods[y * W + x]]); continue; }
    let f = 0; for (let k = 1; k <= FH; k++) if (!inS(x, y + k)) { f = k; break; }
    if (!f && slim && slim[y * W + x]) { let d = 1; while (d < 90 && slim[(y + d) * W + x]) d++; f = ((d - 1) % 15) + 1; if (f > 12 && slim[Math.max(0, y - 2) * W + x]) f = 12; }
    const up = brick ? 0 : riser(x, y); if (up) { // the lip is the colour of the ground up there
      if (up[0] <= 3) { p.set(x, y, up[0] === 1 ? E[5] : up[0] === 2 ? F[0] : E[0]); continue; }
      f = ((up[1] - 1) % 15) + 1; if (f > 12 && up[1] > 15) f = 12;
    }
    const top = !up && !inS(x, y - 1), side = !inS(x - 1, y) || !inS(x + 1, y); let c;
    if (f) { // a front: bricks, or bands of rock
      if (side || f === 1) c = E[0]; else if (f === FH) c = E[5]; else if (f === FH - 1) c = E[4];
      else if (brick) { const r = Math.floor(y / 5); c = y % 5 === 4 || (x + (r % 2) * 5) % 10 === 0 ? E[1] : tone(x, y, 1 - f / FH + (hash(Math.floor((x + (r % 2) * 5) / 10), r, S) - 0.5) * 0.4, [E[4], E[3], E[2]], 0.9); }
      else { // fat upright stones, each lit on its left, shorter ones stood in front of taller
        const cell = (q) => (q + 0.5 + (hash(q, 5, S) - 0.5) * 0.5) * 11, q0 = Math.floor(x / 11); let q = q0, bd = 99; for (let k = -1; k <= 1; k++) { const d = Math.abs(x - cell(q0 + k)); if (d < bd) { bd = d; q = q0 + k; } }
        const l = (cell(q - 1) + cell(q)) / 2, w = (cell(q + 1) + cell(q)) / 2 - l, u = (x - l) / w, cap = 6 + Math.floor(hash(q, 8, S) * 6), low = f <= cap, v = low ? u : (u + 0.45) % 1;
        c = x - l < 1 && low ? E[0] : f === cap ? E[1] : f === cap - 1 && u > 0.12 && u < 0.8 ? E[5] : !low && Math.abs(u - 0.55) < 0.6 / w ? E[1] : tone(x, y, v * 0.72 + (1 - f / FH) * 0.3, low ? [E[4], E[3], E[2]] : [E[3], E[2], E[2]], 0.9);
      }
    } else { // the top of it
      const G = look.grassTop, near = !inS(x, y + FH + 1) || !inS(x, y + FH + 2) || !inS(x, y + FH + 3); c = top || side ? E[0] : G ? (near && dith(x, y) > -0.2 ? G[0] : tone(x, y, noise(x / 24, y / 18, S + 8) * 1.1, [G[1], G[1], G[2]], 0.9)) : brick ? tone(x, y, noise(x / 30, y / 24, S + 8), [E[2], E[1]], 0.5) : tone(x, y, near ? 0.9 : noise(x / 30, y / 22, S + 8) * 0.95, [E[4], E[4], E[5]], 0.9);
      if (!G && !brick && !near && hash(x, y, S + 7) > 0.985) c = E[3];
    }
    p.set(x, y, c);
  }
  // ---- pier planks, holes
  const wood = ['c79a5b', 'e3bc7c', '9a6d3f', '4c331e'].map(hex);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = kind(Math.floor(x / T), Math.floor(y / T)), gx = Math.floor(x / T), gy = Math.floor(y / T); if (k === 'pier') { const m = y % 5, n = Math.floor(y / 5); let c = m === 4 || (x + n * 11) % 23 === 0 ? wood[3] : m === 0 ? wood[1] : tone(x, y, hash(Math.floor((x + n * 11) / 23), n, S), [wood[0], wood[2]], 0.8); if ((kind(gx - 1, gy) !== 'pier' && x % T === 0) || (kind(gx + 1, gy) !== 'pier' && x % T === T - 1)) c = wood[3]; p.set(x, y, c); if (kind(gx, gy + 1) === 'water' && y % T === T - 1) for (let q = 1; q < 6; q++) if (q < 3 || x % 12 < 3) p.set(x, y + q, wood[3]); else if (dith(x, y + q) > 0) p.set(x, y + q, Q[0]); }
    if (k === 'hole') { const u = (x % T - 7.5) / 7.4, v = (y % T - 8) / 6.4, d = u * u + v * v; if (d < 1) p.set(x, y, d > 0.8 ? P[3] : v + dith(x, y) * 0.5 < -0.3 ? hex('3b2436') : hex('141a33')); } }
  // ---- flowers, five dots each, in small families
  if (look.bloom.length) for (let k = 0; k < (W * H) / 4200; k++) { const bx = R() * W, by = R() * H, c = look.bloom[Math.floor(R() * look.bloom.length)], n = 1 + Math.floor(R() * 3), o = hex(BLOOM[c[0]]), m = hex(BLOOM[c[1]]); for (let i = 0; i < n; i++) { const x = Math.round(bx + (R() - 0.5) * 26), y = Math.round(by + (R() - 0.5) * 18); if (x > 6 && y > 8 && x < W - 6 && y < H - 4 && free(x, y) && free(x - 4, y) && free(x + 4, y)) { p.set(x, y, m); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + a, y + b, o); } } }
  const bloom = []; // loose pebbles used to go here, but nobody could tell what they were
  // ---- hiding grass: blades you stand behind, one row of blades a strip so people sort between them
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(hide, x, y) > 0.5 && !inS(x, y)) p.set(x, y, tone(x, y, 0.5, [look.hide[1], look.hide[0]], 0.8));
  const blades = []; for (let gy = 0; gy < room.h; gy++) for (let gx = 0; gx < room.w; gx++) if (kind(gx, gy) === 'hide') for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const v = hash(gx * 2 + q, gy * 3 + r, S), bx = gx * T + q * 8 + 4 + (r % 2) * 4 + Math.round((v - 0.5) * 3), by = gy * T + 8 + r * 5; if (at(hide, bx, gy * T + 6 + r * 2) > 0.44 + v * 0.08) blades.push([bx, by, Math.floor(v * 3)]); }
  return { px: p, water: wmask, bloom, blades, look, S, W, H };
}

// All of a room's ground that can be got ready ahead: the dots, the tall
// grass in rows, and where the water catches the light. Plain things only,
// so it can be made in another thread and sent across.
export function painted(room) {
  const p = paintGround(room), { W, H, water } = p, rows = {}, glints = [], G = rnd('glint' + room.seed);
  for (const b of p.blades) (rows[b[1]] ||= []).push(b);
  for (let i = 0; i < W * H; i++) if (water[i] && G() < 0.05) { const x = i % W, y = (i / W) | 0; if (Math.sin(x * 0.043 + y * 0.021 + 2) + Math.sin(y * 0.087 - x * 0.017) < 0.7) continue; /* in groups, with quiet water between */ let ok = 1; for (let k = -5; k <= 6 && ok; k++) if (!water[y * W + x + k] || !water[Math.max(0, y - 5) * W + x + k] || !water[Math.min(H - 1, y + 1) * W + x + k]) ok = 0; if (ok) glints.push([x, y, noise(x / 3, y / 3, 7) * 6.3]); }
  return { d: p.px.d, W, H, rows, glints, still: p.bloom };
}
