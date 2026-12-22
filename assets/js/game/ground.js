// The Long Road to Dawnspire: places, painted as one scene. No repeating tiles: every edge is a wobbly shape laid over the walking grid.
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
// ---- colours of each place. floor: base, soft patch, second patch. tuft: dark to light.
const L = {
  wick: { floor: ['9eb862', 'a9c26a', '94b05c'], tuft: ['6f9a4c', '83ab50', 'c6d274', 'e0dd86'], path: ['d8b27c', 'e4c490', 'c69a68', 'a87c56'], edge: ['1f4038', '2f6440', '478a42', '6cae48', 'a0cc54', 'd0e274'], leafy: 1, water: ['3f74b8', '4c8ccc', '6cb0e0', 'a8dcf0', '7c6a50'], hide: ['2f6440', '478a42', '6cae48', 'a0cc54', 'd0e274'], bloom: ['white', 'gold', 'red', 'blue'] },
  desert: { floor: ['ecc88c', 'f2d49c', 'e4bc80'], tuft: ['c89c64', 'd8b074', 'f8e4b4', 'fff0cc'], path: ['dcae74', 'e8c088', 'c89860', 'ac7c50'], edge: ['5c3440', '8c5448', 'b87854', 'd89c64', 'f0c484', 'fce4b0'], water: ['2f8c9c', '44a8b0', '74ccc8', 'c0f0e0', 'b08858'], hide: ['7c5c3c', 'a48448', 'c8a858', 'e4c874', 'f8e8a4'], bloom: ['red', 'gold'], waves: 1 },
  seaside: { floor: ['f0d8a8', 'f6e2b8', 'e8cc9a'], tuft: ['d0b078', 'e0c48c', 'fff0cc', 'fffae0'], path: ['c89468', 'dcac7c', 'a87450', '6c4440'], edge: ['4c2c48', '84485c', 'b46c70', 'dc9484', 'f4bc9c', 'ffdcb8'], grassTop: ['4f8c44', '7cb254', '8cbe5c'], water: ['3a86c4', '4aa4d4', '78cce0', 'e8fcf8', 'd8b888'], hide: ['3c7464', '5c9c6c', '8cc07c', 'b8dc94', 'e4f0b4'], bloom: ['white', 'blue'], planks: 1 },
  cave: { floor: ['3c5488', '445e94', '364c7c'], tuft: ['2c4070', '4c6ca4', '6c94c4', '94c0e0'], path: ['4c6498', '5874a8', '3c5080', '2c3c68'], edge: ['141c3c', '1e2c58', '2c4074', '3c5890', '5478ac', '80a8d0'], water: ['1c6c94', '2888ac', '4cb4c8', 'a0ecec', '24345c'], hide: ['24406c', '34608c', '4c88a8', '74b4c4', 'b0e4e4'], bloom: [] },
  forest: { floor: ['6c9858', '78a45e', '608c54'], tuft: ['44744c', '558450', '94b868', 'b4cc7c'], path: ['b08c60', 'c09c6c', '9c7854', '745844'], edge: ['16293c', '1f4450', '2c6458', '488460', '78a868', 'b0cc80'], leafy: 1, water: ['2c6c88', '3c8898', '64b0a8', 'b4e4cc', '50543c'], hide: ['1f4450', '2c6458', '488460', '78a868', 'b0cc80'], bloom: ['white', 'blue'], mush: 1 },
  field: { floor: ['b8c06c', 'c4ca78', 'acb664'], tuft: ['8c9c4c', 'a0ac54', 'dcd884', 'f0e49c'], path: ['d8b47c', 'e4c48c', 'c49c68', 'a47c54'], edge: ['3c2c3c', '6c5044', '94704c', 'bc985c', 'dcc074', 'f4e49c'], leafy: 1, water: ['3f7cb4', '5096c8', '78b8dc', 'b8e4f0', '84704c'], hide: ['94703c', 'b88c44', 'd8b050', 'f0cc68', 'fce898'], bloom: ['red', 'white', 'gold', 'blue'] },
  halls: { floor: ['b87c60', 'c0866a', 'b07458'], tuft: ['a06850', 'a87058', 'c89078', 'd8a488'], path: ['a83c4c', 'b84c58', '8c2c44', '6c2038'], edge: ['3c2440', '5c3c54', '84586c', 'a87c80', 'd0a89c', 'f0d4bc'], water: ['3c5c94', '4c78b0', '74a4cc', 'b8dcec', '5c3c54'], hide: ['5c2840', '843850', 'a84c60', 'c86c74', 'e49c90'], bloom: [], boards: 1 },
  cellars: { floor: ['6c7490', '757e9a', '636a86'], tuft: ['545c7c', '5c6484', '848cac', '9ca4bc'], path: ['7c849c', '8890a8', '6c7490', '505878'], edge: ['20203c', '343858', '4c5478', '6c7898', '949cb4', 'bcc4d0'], water: ['1c7c7c', '2c9c94', '5cc4b0', 'b4f0d8', '3c4464'], hide: ['34504c', '4c7058', '6c9468', '94b47c', 'c0d498'], bloom: [], flags: 1 },
  spire: { floor: ['504868', '585074', '484060'], tuft: ['3c3458', '443c60', '6c6090', '887cac'], path: ['5c5480', '685e8c', '4c446c', '383054'], edge: ['181430', '282048', '3c3464', '54487c', '786ca0', 'a498c4'], water: ['28346c', '384c8c', '5878b4', 'a0c0e4', '282048'], hide: ['2c2450', '40346c', '5c4c8c', '8070ac', 'b0a0d0'], bloom: [], flags: 1 },
};
L.ruins = { ...L.desert, floor: ['bc9470', 'c49e7a', 'b48a66'], edge: ['4c2c3c', '744448', '986458', 'bc8868', 'dcb084', 'f4d8a8'], flags: 1, waves: 0 };
export const LOOKS = Object.fromEntries(Object.entries(L).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([a, v]) => [a, Array.isArray(v) && a !== 'bloom' ? v.map(hex) : v]))]));
const SOLID = { edge: 1, wall: 1 };
// room: { w, h, area, seed, grid: [[kind,...],...], things: [{name,x,y}] }
export function paintGround(room, look = LOOKS[room.area] || LOOKS.wick) {
  const W = room.w * T, H = room.h * T, p = new Px(W, H), R = rnd((room.seed || 'x') + room.area), S = Math.floor(R() * 9999);
  const kind = (x, y) => room.grid[Math.max(0, Math.min(room.h - 1, y))][Math.max(0, Math.min(room.w - 1, x))];
  // how much of a kind a dot belongs to: smooth between cell centres, wobbled by noise
  const field = (test, wob = 0.34, sc = 7) => { const c = []; for (let y = -1; y <= room.h; y++) { c.push([]); for (let x = -1; x <= room.w; x++) c[y + 1].push(test(kind(x, y), x, y) ? 1 : 0); }
    const f = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const gx = (x + 0.5) / T + 0.5, gy = (y + 0.5) / T + 0.5, i = Math.floor(gx), j = Math.floor(gy), u = gx - i, v = gy - j; const a = c[j][i], b = c[j][i + 1] ?? a, d = (c[j + 1] || c[j])[i], e = (c[j + 1] || c[j])[i + 1] ?? d; f[y * W + x] = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + e * u) * v + (noise(x / sc, y / sc, S) - 0.5) * wob; } return f; };
  const at = (f, x, y) => { x = Math.floor(x); y = Math.floor(y); return f[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))]; };
  const F = look.floor, tu = look.tuft;
  // ---- floor: one flat colour, two very soft patches
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = noise(x / 34, y / 24, S + 5) + (noise(x / 5, y / 4, S + 6) - 0.5) * 0.12; p.set(x, y, n > 0.62 ? F[1] : n < 0.34 ? F[2] : F[0]); }
  if (look.waves) for (let k = 0; k < (W * H) / 900; k++) { const x0 = R() * W, y0 = R() * H, l = 10 + R() * 22; for (let i = 0; i < l; i++) { const u = i / l; if (R() < 0.94) p.set(Math.round(x0 + i), Math.round(y0 + Math.sin(u * 3.1) * -2.4), R() < 0.5 ? tu[1] : F[2]); if (u > 0.15 && u < 0.7) p.set(Math.round(x0 + i), Math.round(y0 + Math.sin(u * 3.1) * -2.4) - 1, tu[2]); } }
  if (look.boards) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.floor(y / 8); if (y % 8 === 7) p.set(x, y, tu[0]); else if (y % 8 === 0) p.set(x, y, F[1]); if ((x + r * 23) % 46 === 0 && y % 8 !== 7) p.set(x, y, tu[0]); }
  if (look.flags) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.floor(y / 12), o = (r % 2) * 9, q = Math.floor((x + o) / 18), e = y % 12 === 11 || (x + o) % 18 === 17; const v = hash(q, r, S); if (e) p.set(x, y, tu[v > 0.3 ? 0 : 1]); else if (y % 12 === 0 || (x + o) % 18 === 0) p.set(x, y, tu[2], 110); else if (v > 0.82) p.set(x, y, F[1]); else if (v < 0.2) p.set(x, y, F[2]); }
  const path = field((k) => k === 'path' || k === 'pier'), water = field((k) => k === 'water', 0.3, 9), solid = field((k) => SOLID[k], look.leafy ? 0.44 : 0.26, 6), hide = field((k) => k === 'hide', 0.3, 5), wet = field((k) => k === 'wet' || k === 'water', 0.3, 10);
  const pier = (x, y) => kind(Math.floor(x / T), Math.floor(y / T)) === 'pier';
  // ---- wet sand, path, water
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (at(wet, x, y) > 0.36) p.set(x, y, look.path[2], at(wet, x, y) > 0.46 ? 130 : 70);
    const v = at(path, x, y), P = look.path;
    if (v > 0.5 && !pier(x, y)) { const up = at(path, x, y - 1) <= 0.5, dn = at(path, x, y + 1) <= 0.5, sd = at(path, x - 1, y) <= 0.5 || at(path, x + 1, y) <= 0.5, n = noise(x / 11, y / 8, S + 9); let c = n > 0.64 ? P[1] : n < 0.3 ? P[2] : P[0]; if (look.planks) { const m = y % 6; c = m === 5 ? P[3] : m === 0 ? P[1] : (hash(Math.floor(x / 19 + Math.floor(y / 6) * 0.37), Math.floor(y / 6), S) > 0.6 ? P[2] : P[0]); } p.set(x, y, up ? P[3] : dn ? P[1] : sd ? P[2] : c); }
  }
  // small stones in the path
  for (let k = 0; k < W * H / 260; k++) { const x = Math.floor(R() * W), y = Math.floor(R() * H); if (at(path, x, y) > 0.62 && at(path, x + 3, y + 2) > 0.62 && !pier(x, y) && !look.planks) { p.set(x, y, look.path[1]); p.set(x + 1, y, look.path[1]); p.set(x, y + 1, look.path[3]); p.set(x + 1, y + 1, look.path[3]); if (R() < 0.4) { p.set(x + 2, y, look.path[1]); p.set(x + 2, y + 1, look.path[3]); } } }
  const wmask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = at(water, x, y), Q = look.water; if (v <= 0.5) continue; wmask[y * W + x] = 1; const bank = at(water, x, y - 4) <= 0.5; const foam = at(water, x, y + 1) <= 0.5 || at(water, x - 1, y) <= 0.5 || at(water, x + 1, y) <= 0.5; let c = v > 0.96 ? Q[0] : v > 0.76 ? Q[1] : Q[1]; if (v < 0.66) c = Q[2]; if (bank) c = at(water, x, y - 1) <= 0.5 ? look.path[3] : at(water, x, y - 3) <= 0.5 ? Q[4] : Q[0]; else if (foam) c = Q[3]; p.set(x, y, c); }
  // ---- loose tufts, never in rows
  const free = (x, y) => at(path, x, y) < 0.36 && at(water, x, y) < 0.34 && at(solid, x, y) < 0.4 && at(hide, x, y) < 0.4;
  const tuft = (x, y, big) => { const n = big ? 7 : 4; for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * 1.9 + (R() - 0.5) * 1.4, h = 2 + R() * (big ? 4 : 2) - Math.abs(dx) * 0.22, lean = dx * 0.28, c = R() < 0.4 ? tu[2] : R() < 0.45 ? tu[3] : tu[1]; for (let k = 0; k < h; k++) p.set(Math.round(x + dx + lean * (k / 2)), Math.round(y - k), k === 0 ? tu[0] : c); } for (let i = 0; i < n + 3; i++) if (R() < 0.5) p.set(Math.round(x + (R() - 0.5) * n * 3), Math.round(y + R() * 2 - 0.5), tu[0]); };
  if (!look.boards && !look.flags && room.area !== 'cave') {
    const N = (W * H) / (look.waves ? 5200 : 1500); for (let k = 0; k < N; k++) { const x = R() * W, y = R() * H; if (free(x, y) && free(x - 6, y) && free(x + 6, y)) tuft(x, y, R() < 0.45); }
  }
  // grass leaning over the path's edge
  if (look.leafy) for (let y = 2; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (at(path, x, y) <= 0.5 && at(path, x, y + 1) > 0.5 && !pier(x, y + 1) && R() < 0.34) { p.set(x, y + 1, F[0]); if (R() < 0.5) p.set(x, y + 2, tu[0]); }
  // ---- what can't be walked on: a raised mass with a lit top and a front you can see
  const E = look.edge, FH = look.leafy ? 7 : 11;
  const inS = (x, y) => y >= H ? true : at(solid, x, y) > 0.5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inS(x, y)) { let d = 0; for (let k = 1; k <= 5; k++) if (inS(x - Math.round(k * 0.6), y - k)) { d = k; break; } if (d) p.set(x, y, E[0], d < 4 ? 74 : 40); continue; }
    let f = 0; for (let k = 1; k <= FH; k++) if (!inS(x, y + k)) { f = k; break; }
    const rim = !inS(x - 1, y) || !inS(x + 1, y) || !inS(x, y - 1) || (f === 1);
    if (look.leafy) { // hedge and tree line: clumps of leaves
      let bd = 9, bx = 0, by = 0, sd = 9; const ci = Math.floor(x / 8), cj = Math.floor(y / 7);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const qx = (ci + i + 0.5 + (hash(ci + i, cj + j, S) - 0.5) * 0.9) * 8, qy = (cj + j + 0.5 + (hash(ci + i, cj + j, S + 1) - 0.5) * 0.9) * 7, r = 0.8 + hash(ci + i, cj + j, S + 2) * 0.5, dx = (x - qx) / 5 / r, dy = (y - qy) / 4.4 / r, d = dx * dx + dy * dy - (qy - y) * -0.03; if (d < bd) { sd = bd; bd = d; bx = dx; by = dy; } else if (d < sd) sd = d; }
      const big = noise(x / 30, y / 22, S + 3) - 0.5, z = Math.sqrt(Math.max(0, 1.2 - bd)); let l = 1.55 + z * 1.5 - bx * 1.0 - by * 1.35 - (sd - bd < 0.16 ? 0.8 : 0) - (f ? 1.9 - f * 0.18 : 0) + big * 2 + (hash(x, y, S) > 0.86 ? 1 : 0); const i = Math.max(1, Math.min(5, Math.round(l))); p.set(x, y, rim ? E[0] : E[i]);
    } else if (f) { // rock face
      const b = noise(x / 5, y / 14, S + 2), crack = Math.abs(noise(x / 6, y / 22, S + 4) - 0.5) < 0.035; p.set(x, y, rim ? E[0] : crack ? E[1] : f > FH - 2 ? E[3] : b > 0.55 ? E[2] : f < 4 ? E[1] : E[2]);
    } else { const G = look.grassTop, n = noise(x / 13, y / 9, S + 8); const near = !inS(x, y + FH + 1) || !inS(x, y + FH + 2); let c; if (G) c = near ? G[0] : n > 0.6 ? G[2] : G[1]; else c = near ? E[5] : n > 0.62 ? E[5] : E[4]; p.set(x, y, rim ? E[0] : c); if (G && near && hash(x, 1, S) > 0.5) p.set(x, y + 1, G[0]); }
  }
  // ---- pier planks, holes
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = kind(Math.floor(x / T), Math.floor(y / T)), gx = Math.floor(x / T), gy = Math.floor(y / T); if (k === 'pier') { const m = y % 5, P = [hex('c89468'), hex('e0b484'), hex('a87450'), hex('5c3a40')]; let c = m === 4 ? P[3] : m === 0 ? P[1] : hash(Math.floor(x / 23 + gy), Math.floor(y / 5), S) > 0.55 ? P[2] : P[0]; const l = kind(gx - 1, gy) !== 'pier' && x % T === 0, r = kind(gx + 1, gy) !== 'pier' && x % T === T - 1; if (l || r) c = P[3]; p.set(x, y, c); if (kind(gx, gy + 1) === 'water' && y % T === T - 1) for (let q = 1; q < 6; q++) { const post = x % 12 < 3; p.set(x, y + q, post || q < 3 ? P[3] : look.water[0], post || q < 3 ? 255 : 160); } }
    if (k === 'hole') { const u = (x % T - 7.5) / 7.4, v = (y % T - 8) / 6.4, d = u * u + v * v; if (d < 1) p.set(x, y, d > 0.8 ? look.path[3] : v < -0.35 ? hex('3b2436') : hex('1a1428')); } }
  // ---- flowers and pebbles, in small families
  const bloom = []; if (look.bloom.length) for (let k = 0; k < (W * H) / 5200; k++) { const bx = R() * W, by = R() * H, c = look.bloom[Math.floor(R() * look.bloom.length)], n = 1 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const x = Math.round(bx + (R() - 0.5) * 22), y = Math.round(by + (R() - 0.5) * 14); if (x > 6 && y > 8 && x < W - 6 && y < H - 4 && free(x, y) && free(x - 5, y) && free(x + 5, y)) bloom.push({ name: 'prop/flower-' + c, x, y }); } }
  if (!look.boards) for (let k = 0; k < (W * H) / 16000; k++) { const x = Math.round(R() * W), y = Math.round(R() * H); if (free(x, y) && free(x + 8, y)) bloom.push({ name: 'prop/pebble', x, y }); }
  // ---- hiding grass: blades you stand behind, one row of blades a strip so people sort between them
  const blades = []; for (let gy = 0; gy < room.h; gy++) for (let gx = 0; gx < room.w; gx++) if (kind(gx, gy) === 'hide') for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const bx = gx * T + q * 5.5 + 2 + (r % 2) * 2.5 + (R() - 0.5) * 2, by = gy * T + 6 + r * 5 + Math.floor((R() - 0.5) * 3), big = R(); for (let i = -3; i <= 3; i++) blades.push([bx + i * 0.9, Math.round(by), Math.round(7 + big * 4 - Math.abs(i) * 1.1 + R() * 2), i, big]); }
  return { px: p, water: wmask, bloom, blades, look, S, W, H };
}
