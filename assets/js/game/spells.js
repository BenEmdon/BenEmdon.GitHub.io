/*
  The Long Road to Dawnspire: what a card does when it lands.

  Each type is drawn here dot by dot, at whatever size whoever got hit is, so
  the dots stay the same size as everybody else's. e: { x, y, seed, big, twice },
  t runs 0 to 1, k is how big, K is its four colours with the brightest first.
*/
import { bayer, grain } from "./pixels.js?v=k3";

const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, round, atan2, sqrt } = Math;
const hypot = (a, b) => sqrt(a * a + b * b); // Math.hypot minds about numbers nobody has here, and takes its time over it
const r = (n, k) => grain(n, k, 171);
const lim = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const part = (t, a, b) => lim((t - a) / (b - a));
const at = (x, y) => (bayer(x & 255, y & 255) + 0.5) / 16;
// Something soft to push flames about with.
const N = new Float32Array(4096); for (let i = 0; i < 4096; i += 1) N[i] = grain(i & 63, i >> 6, 5);
const swell = (x, y) => { const i = floor(x), j = floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i & 63, b = (i + 1) & 63, c = (j & 63) << 6, d = ((j + 1) & 63) << 6; return (N[a + c] * (1 - u) + N[b + c] * u) * (1 - v) + (N[a + d] * (1 - u) + N[b + d] * u) * v; };

// Any shape with corners. how(x, y) says which colour, or nothing.
function shape(buf, P, how) {
  let [a, b] = [1e9, -1e9]; for (const [, y] of P) { a = min(a, y); b = max(b, y); }
  for (let y = max(0, floor(a)); y <= min(buf.h - 1, b); y += 1) {
    const X = [];
    for (let i = 0; i < P.length; i += 1) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; if ((y0 <= y + 0.5) !== (y1 <= y + 0.5)) X.push(x0 + ((y + 0.5 - y0) / (y1 - y0)) * (x1 - x0)); }
    X.sort((p, q) => p - q);
    for (let i = 0; i + 1 < X.length; i += 2) for (let x = max(0, round(X[i])); x < min(buf.w, round(X[i + 1])); x += 1) { const c = how(x, y); if (c) buf.set(x, y, c); }
  }
}
// A cut: white along the front of it, and coming apart in dots behind. u: how much of it's there, from one end; v: how much has gone, from the same end.
function cut(buf, cx, cy, R, a0, a1, fat, K, u, v) {
  const X = [cx - R - 2, cx + R + 2].map(round), Y = [cy - R - 2, cy + R + 2].map(round), far = (R + 0.5) ** 2, near = max(0, R - fat - 1.5) ** 2;
  for (let y = max(0, Y[0]); y <= min(buf.h - 1, Y[1]); y += 1) for (let x = max(0, X[0]); x <= min(buf.w - 1, X[1]); x += 1) {
    const g2 = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (g2 > far || g2 < near) continue; const d = R - hypot(x - cx, y - cy); if (d < 0 || d > fat + 1) continue;
    let q = (atan2(y - cy, x - cx) - a0) / (a1 - a0); if (q < 0) q += TAU / abs(a1 - a0); if (q > u || q < v || q > 1) continue;
    const w = sin(min(1, q / max(0.2, u)) * Math.PI) ** 0.7 * fat; if (d > w) continue;
    const z = d / (w + 0.01); if (z > 0.35 && (z - 0.35) * 1.5 > at(x, y)) continue;
    const g = z + (at(x, y) - 0.5) * 0.26; buf.set(x, y, d < 1.2 || g < 0.24 ? "bone4" : g < 0.46 ? K[0] : g < 0.7 ? K[1] : K[2]);
  }
}
const bits = (buf, e, t, k, keys, n, far, up = 0) => { for (let i = 0; i < n; i += 1) { const a = r(i, e.seed) * TAU, d = far * k * (0.35 + r(i, e.seed + 1) * 0.65) * (1 - (1 - t) ** 3), z = t < 0.4 ? 2 : 1; if (t > 0.7 + r(i, 7) * 0.3) continue; const X = round(e.x + cos(a) * d), Y = round(e.y + sin(a) * d * 0.8 - up * t * k + t * t * 26 * k * (up ? 0 : 1)); if (z > 1 && i % 3 === 0) { buf.rect(X - 1, Y, 4, 2, keys[i % 3]); buf.rect(X, Y - 1, 2, 4, keys[i % 3]); buf.set(X, Y, "bone4"); } else buf.rect(X, Y, z, z, keys[i % 3]); } };

export const SPELLS = {
  // One fire, not nine: it swells, licks upward and tears off at the top.
  fire(buf, e, t, k, K) {
    const W = 33 * k, H = 88 * k, foot = round(e.y + 32 * k), on = min(1, t * 5) * (1 - part(t, 0.55, 1) ** 1.5), lift = part(t, 0.5, 1) * 34 * k;
    for (let y = max(0, round(foot - H)); y <= min(buf.h - 1, foot); y += 1) { const v = (foot - y) / H, sway = sin(v * 5 - t * 15 + e.seed) * 6 * v * k; for (let x = max(0, round(e.x - W * 1.35)); x <= min(buf.w - 1, e.x + W * 1.35); x += 1) {
      const s = (x - e.x - sway) / W; const down = abs(s) ** 1.7 * (0.75 + v * 1.1), cold = v * 1.5; if (on * 1.8 - down - cold + 0.62 < 0.12) continue;
      const n = swell(x / (7 * k) + e.seed, y / (13 * k) + t * 13) * 0.62 + swell(x / (3.4 * k), y / (6 * k) + t * 21 + 31) * 0.38;
      if (y > foot - (abs(s) ** 2.4 * 5 + (n - 0.42) * 13) * k) continue; // it doesn't stand on a ruler
      const tongue = 0.62 + 0.38 * sin(s * 6.5 + e.seed * 1.7 + t * 5) * (1 - v);
      let q = on * (1.55 * tongue + 0.25) - down - cold + (n - 0.5) * 1.25;
      if (lift && v < lift / H) q -= (lift / H - v) * 7; // the last of it leaves the ground
      if (q <= 0.12) continue;
      const z = q + (at(x, y) - 0.5) * 0.2;
      buf.set(x, y, z > 1.24 ? "bone4" : z > 0.9 ? K[0] : z > 0.6 ? K[1] : z > 0.34 ? K[2] : K[3]);
    } }
    bits(buf, e, t, k, K, 18, 34, 46);
  },
  // Crystals, all at once, and then they break.
  ice(buf, e, t, k, K) {
    const up = 1 - (1 - part(t, 0, 0.2)) ** 3, off = part(t, 0.52, 1), foot = e.y + 33 * k;
    const S = [[-28, 30, 15, -0.5], [27, 34, 15, 0.46], [-17, 50, 18, -0.22], [17, 58, 19, 0.2], [-2, 74, 22, -0.03], [-35, 15, 10, -0.75], [35, 17, 10, 0.7], [10, 30, 15, 0.12], [-12, 24, 13, -0.14]];
    S.forEach(([dx, tall, w, lean], i) => {
      const h = tall * k * up * (0.9 + r(i, e.seed) * 0.25), W = w * k * (0.6 + up * 0.4), x = e.x + dx * k, L = lean * h, N = off ? 4 : 1;
      for (let n = 0; n < N; n += 1) { // whole, or in pieces going their own way
        const a = n / N, b = (n + 1) / N, fx = off * (dx * 0.9 + (r(i * 4 + n, 5) - 0.5) * 46) * k, fy = (-off * (20 + r(i * 4 + n, 6) * 34) + off * off * 66) * k, wa = W * (a > 0.62 ? (1 - a) / 0.38 : 0.8 + a * 0.32), wb = W * (b > 0.62 ? (1 - b) / 0.38 : 0.8 + b * 0.32), sk = off ? (r(i * 4 + n, 9) - 0.5) * 8 * k : 0;
        const P = [[x + L * a - wa / 2 + fx, foot - h * a + fy + sk], [x + L * b - wb / 2 + fx, foot - h * b + fy], [x + L * b + wb / 2 + fx, foot - h * b + fy], [x + L * a + wa / 2 + fx, foot - h * a + fy - sk]];
        shape(buf, P, (X, Y) => {
          if (off && off * 1.15 > at(X, Y) + 0.12) return 0;
          const v = (foot + fy - Y) / (h + 0.01), m = x + L * v + fx, half = (v > 0.62 ? (1 - v) / 0.38 : 0.8 + v * 0.32) * W * 0.5, q = (X + 0.5 - m) / (half + 0.01);
          if (abs(q) > 1 - 1.2 / (half + 0.4)) return q < 0 ? "bone4" : K[3];
          if (q < -0.12) return v * 0.7 + 0.25 > at(X, Y) ? K[0] : K[1];
          if (q < 0.06) return "bone4";
          return v * 0.8 + 0.1 > at(X, Y) ? K[1] : K[2];
        });
      }
    });
    if (t < 0.7) for (let i = 0; i < 6; i += 1) { const u = part(t, 0.12 + i * 0.07, 0.34 + i * 0.07), z = round(sin(u * Math.PI) * 4 * k); if (!z) continue; const [x, y] = [round(e.x + (r(i, e.seed + 2) - 0.5) * 62 * k), round(e.y + (r(i, e.seed + 3) - 0.7) * 66 * k)]; buf.rect(x - z, y, z * 2 + 1, 1, "bone4"); buf.rect(x, y - z, 1, z * 2 + 1, "bone4"); }
  },
  // It never takes the same way down twice.
  lightning(buf, e, t, k, K) {
    const go = floor(t * 8), on = t < 0.6 && (t * 8) % 1 < 0.72, foot = e.y + 30 * k;
    // From one place to another by way of nowhere much: each piece is broken in the middle, and then each half of it.
    const way = (x0, y0, x1, y1, wild, seed, deep) => {
      let P = [[x0, y0], [x1, y1]];
      for (let d = 0, w = wild; d < deep; d += 1, w *= 0.54) P = P.flatMap(([a, b], i) => { if (!i) return [[a, b]]; const [c, f] = P[i - 1], q = (r(i * 7 + d * 31, seed) - 0.5) * 2 * w, n = hypot(a - c, b - f) + 0.01; return [[(a + c) / 2 - ((b - f) / n) * q, (b + f) / 2 + ((a - c) / n) * q], [a, b]]; });
      return P;
    };
    const run = (P, fat, c, thin = 0) => { for (let i = 0; i + 1 < P.length; i += 1) buf.line(round(P[i][0]), round(P[i][1]), round(P[i + 1][0]), round(P[i + 1][1]), c, max(1, round(fat * (1 - (thin * i) / P.length)))); };
    const glow = (P, R, c, v) => { for (let i = 0; i < P.length; i += 2) { const [X, Y] = P[i]; for (let y = -R; y <= R; y += 1) for (let x = -R; x <= R; x += 1) { const a = round(X + x), b = round(Y + y); if (a >= 0 && b >= 0 && a < buf.w && b < buf.h && (1 - hypot(x, y) / R) * v > at(a, b)) buf.set(a, b, c); } } };
    if (on) {
      const sd = e.seed + go * 3, main = way(e.x + (r(go, e.seed) - 0.5) * 70 * k, -6, e.x, foot, 24 * k, sd, 6), F = max(1, round(2.4 * k * (1 - t)));
      const arms = [18, 30, 40, 50].map((j, i) => way(main[j][0], main[j][1], main[j][0] + (i % 2 ? 1 : -1) * (20 + r(j, sd) * 30) * k, main[j][1] + (18 + r(j, sd + 2) * 22) * k, 9 * k, sd + j, 4));
      if (e.big) arms.push(way(e.x + 46 * k, -6, e.x + 14 * k, foot - 8, 20 * k, sd + 9, 6));
      glow(main, round(9 * k), "purple3", 0.7); glow(main, round(5 * k), K[1], 0.8);
      for (const a of arms) { run(a, F, K[1], 0.8); run(a, max(1, F - 2), "bone4", 0.9); }
      run(main, F + 3, K[1]); run(main, F + 1, K[0]); run(main, max(1, F - 1), "bone4");
      for (let y = floor(foot - 9 * k); y < foot + 7 * k; y += 1) for (let x = floor(e.x - 30 * k); x < e.x + 30 * k; x += 1) { const q = (1 - hypot((x - e.x) / (30 * k), (y - foot) / (7 * k))) * 1.5; if (q > at(x, y) && x >= 0 && x < buf.w && y >= 0 && y < buf.h) buf.set(x, y, q > 0.8 + at(x, y) * 0.4 ? "bone4" : q > 0.4 + at(x, y) * 0.3 ? K[0] : K[1]); } // where it goes in
      for (let i = 0; i < 9; i += 1) { const a = Math.PI + (i / 8) * Math.PI, d = (12 + r(i, sd) * 30) * k; run(way(e.x + cos(a) * 6 * k, foot + sin(a) * 2, e.x + cos(a) * d, foot + sin(a) * d * 0.5, 4 * k, sd + i, 2), 1, i % 2 ? "bone4" : K[0]); }
    }
    for (let i = 0; i < 6; i += 1) { const u = (t * 3 + r(i, 4)) % 1; if (t < 0.25 || t > 0.9 || u > 0.55) continue; const x = e.x + (r(i + floor(t * 3) * 7, 5) - 0.5) * 50 * k, y = e.y + (r(i + floor(t * 3) * 7, 6) - 0.5) * 56 * k, P = way(x, y, x + (r(i, 8) - 0.5) * 30 * k, y + (r(i, 9) - 0.5) * 26 * k, 7 * k, e.seed + i + floor(t * 24), 3); run(P, 2, i % 2 ? K[1] : "purple3"); run(P, 1, i % 2 ? "bone4" : K[0]); } // and it hangs about on whoever it hit
  },
  // Rocks with corners on. They come down, they bounce, they roll off.
  crush(buf, e, t, k, K) {
    for (let i = 0; i < 5; i += 1) {
      const u = part(t, i * 0.05, i * 0.05 + 0.2), R = (15 - i * 2 + r(i, e.seed) * 5) * k, side = (i % 2 ? 1 : -1) * (8 + i * 6) * k, land = e.y + ([-6, 6, 20, 24, 27][i]) * k, after = part(t, i * 0.05 + 0.2, 1);
      if (!u) continue;
      const x = e.x + side * (0.5 + after * 1.5), y = u < 1 ? land - (1 - u * u) * 120 * k : land - abs(sin(after * Math.PI * 1.6)) * 20 * k * (1 - after) + after * after * 22 * k, turn = i * 1.7 + (u + after * 2.4) * (i % 2 ? 1 : -1), n = 9 + (i % 3);
      const P = Array.from({ length: n }, (_, j) => { const a = (j / n) * TAU + turn, q = R * (0.78 + r(i * 11 + j, 3) * 0.34); return [x + cos(a) * q, y + sin(a) * q]; });
      const gone = part(t, 0.72, 1), C = cos(turn), S = sin(turn), z = 2.6 * k;
      shape(buf, P.map(([a, b]) => [x + (a - x) * (1 + 1.2 / R), y + (b - y) * (1 + 1.2 / R)]), (X, Y) => (gone * 1.1 > at(X, Y) ? 0 : "ink"));
      const [mx, my] = [x + C * R * 0.16 - R * 0.14, y - R * 0.2], mid = P.map(([a, b]) => [mx + (a - mx) * 0.52, my + (b - my) * 0.52]);
      const stone = (lit) => (X, Y) => { // grit, pits and a crack, all of it turning with the stone
        if (gone * 1.1 > at(X, Y)) return 0;
        const a = (X - x) * C + (Y - y) * S, b = (Y - y) * C - (X - x) * S, g = swell(a / z + i * 9 + 40, b / z + 40), f = swell(a / (z * 3) + 20, b / (z * 3) + i * 7 + 20), crack = abs(swell(a / (z * 4) + 60 + i * 5, b / (z * 4) + 30) - 0.5) < 0.022;
        const v = lit + (at(X, Y) - 0.5) * 0.1 + (g - 0.5) * 0.3 + (f - 0.5) * 0.2 - (crack ? 0.5 : 0);
        return v > 0.94 ? K[0] : v > 0.68 ? K[1] : v > 0.44 ? K[2] : v > 0.2 ? K[3] : "shade0";
      };
      P.forEach(([a, b], j) => { const w = (j + 1) % n, [c, d] = P[w], g = atan2((b + d) / 2 - my, (a + c) / 2 - mx); shape(buf, [[a, b], [c, d], mid[w], mid[j]], stone(0.46 - cos(g - 0.9) * 0.46)); });
      shape(buf, mid, stone(0.72));
      if (u >= 1 && after < 0.35) for (let j = 0; j < 12; j += 1) { const a = Math.PI + r(j, i + 30) * Math.PI, d = (R * 0.7 + after * 90 * k * r(j, i + 31)); const w = j % 3 ? 2 : 3; buf.rect(round(x + cos(a) * d), round(land + R * 0.7 + sin(a) * d * 0.5 + after * after * 60 * k), w, w, j % 2 ? K[1] : K[2]); } // chips off it
    }
    if (t > 0.17 && t < 0.8) bits(buf, { x: e.x, y: e.y + 26 * k, seed: e.seed }, part(t, 0.17, 0.8), k, [K[1], K[2], "paper2"], 22, 48);
  },
  // Nothing in particular, hard: a star where it landed, and what came off.
  plain(buf, e, t, k, K) {
    k = min(k, 2); const u = 0.5 + 0.5 * part(t, 0, 0.08), off = part(t, 0.1, 0.32), R = 15 * k * u, n = 7; // never more than sixty dots across, and gone in half a dozen frames
    if (off < 1) for (let y = max(0, floor(e.y - R)); y <= min(buf.h - 1, e.y + R); y += 1) for (let x = max(0, floor(e.x - R)); x <= min(buf.w - 1, e.x + R); x += 1) {
      const d = hypot(x - e.x, y - e.y) / (R + 0.01); if (d > 1.21 || d < off * 1.15) continue;
      const a = (atan2(y - e.y, x - e.x) / TAU) * n + e.seed, i = floor(a), v = abs(a - i - 0.5) * 2, long = 0.55 + r(((i % n) + n) % n, e.seed) * 0.45, q = long * (1 - v ** 0.6) + 0.2 - d; // points of different lengths
      if (q < 0) continue;
      const z = q * 2.2 + (at(x, y) - 0.5) * 0.5; buf.set(x, y, z > 0.75 ? "bone4" : z > 0.42 ? K[1] : z > 0.16 ? K[2] : K[3]);
    }
    bits(buf, e, t, k, K, 9, 22);
  },
  // In one side and out the other.
  pierce(buf, e, t, k, K) {
    const go = part(t, 0.04, 0.26), out = part(t, 0.34, 0.72);
    if (out < 1) cut(buf, e.x + 40 * k, e.y - 50 * k, 70 * k, 1.05, 3.3, 19 * k, K, go, out);
    if (e.big || e.twice) { const g2 = part(t, 0.18, 0.4), o2 = part(t, 0.5, 0.86); if (g2 && o2 < 1) cut(buf, e.x - 40 * k, e.y - 50 * k, 70 * k, 2.09, -0.16, 19 * k, K, g2, o2); }
    const f = part(t, 0.16, 0.5); if (f && f < 1) for (let i = 0; i < 7; i += 1) { const a = 0.3 + (i / 7) * TAU, d0 = (6 + f * 26) * k, d1 = d0 + (1 - f) * 20 * k; buf.line(round(e.x + cos(a) * d0), round(e.y + sin(a) * d0), round(e.x + cos(a) * d1), round(e.y + sin(a) * d1), i % 2 ? "bone4" : K[0], 1); }
  },
  // Three long nails, out of a hole that wasn't there.
  dark(buf, e, t, k, K) {
    const open = sin(part(t, 0, 0.86) * Math.PI) ** 0.6, R = 40 * k * open;
    if (R > 2) for (let y = max(0, round(e.y - R)); y <= min(buf.h - 1, e.y + R); y += 1) for (let x = max(0, round(e.x - R)); x <= min(buf.w - 1, e.x + R); x += 1) {
      const d = hypot(x - e.x, (y - e.y) * 1.05) / R; if (d > 1) continue;
      const arm = sin(atan2(y - e.y, x - e.x) * 3 + d * 7 - t * 19 + e.seed) * 0.5 + 0.5, q = (1 - d) * 1.35 + arm * 0.62 - 0.32, b = at(x, y);
      if (q > 0.78 + b * 0.3) buf.set(x, y, "ink"); else if (q > 0.52 + b * 0.3) buf.set(x, y, K[3]); else if (q > 0.3 + b * 0.34) buf.set(x, y, arm > 0.8 ? K[1] : K[2]);
    }
    for (let i = 0; i < 3; i += 1) { const go = part(t, 0.16 + i * 0.05, 0.36 + i * 0.05), out = part(t, 0.5 + i * 0.04, 0.8 + i * 0.04); if (go && out < 1) cut(buf, e.x + (32 + i * 16) * k, e.y - (62 - i * 6) * k, 74 * k, 1.2, 3.25, 11 * k, ["purple4", "purple3", "purple2"], go, out); }
    for (let i = 0; i < 14; i += 1) { const u = (t * 1.7 + r(i, 2)) % 1, a = r(i, 3) * TAU + u * 2.6, d = (1 - u) * 56 * k; if (t < 0.66) buf.rect(round(e.x + cos(a) * d), round(e.y + sin(a) * d), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, i % 2 ? K[0] : K[1]); } // everything near goes in
  },
  // Up through the ground, round, and then they flower.
  // Briars like the ones on the growth cards: four greens, pale thorns, up through cracked ground, and only the tips alight.
  growth(buf, e, t, k) {
    const foot = e.y + 35 * k, back = part(t, 0.76, 1), B = ["moss4", "moss3", "leaf2", "moss2", "wall1"], grow = part(t, 0, 0.12);
    // the ground first: it cracks, and the earth's pushed up
    const lid = grow * (1 - back);
    for (let q = 0; q < 7; q += 1) { let [X, Y] = [e.x + (r(q, 40) - 0.5) * 22 * k, foot + 1]; const way = q % 2 ? 1 : -1; for (let i = 0; i < 26 * k * lid; i += 1) { X += way * (0.7 + r(q * 9 + (i >> 2), 41) * 0.6); Y += (r(q * 7 + (i >> 1), 42) - 0.46) * 1.1; buf.set(round(X), round(Y), "ink"); if (i < 10 * k) buf.set(round(X), round(Y) + 1, "ink"); } }
    const heap = (x, w, h) => { for (let X = -w; X <= w; X += 1) { const y = h * (1 - (X / w) ** 2) * lid * (0.8 + r(round(x + X) >> 1, 44) * 0.4); for (let Y = 0; Y < y; Y += 1) { const v = Y / y + (X < 0 ? 0.12 : -0.14) + (at(round(x + X), round(Y)) - 0.5) * 0.3; buf.set(round(x + X), round(foot + 2 - Y), Y > y - 1.2 ? "ink" : v > 0.72 ? "tan1" : v > 0.36 ? "floor1" : "paper0"); } } };
    const G = [[-20, 1, 60, 3.6, 1], [22, -1, 66, 3.8, -1], [-7, -1, 88, 4.8, 1], [9, 1, 76, 4.2, -1]];
    G.forEach(([dx, way, tall, fat, hook], i) => {
      const up = 1 - (1 - part(t, 0.04 + i * 0.035, 0.36 + i * 0.035)) ** 2, L = tall * k, n = floor(L * 1.38 * up * (1 - back ** 2)); if (n < 2) return;
      // up in a slow bend, and the last of it winds in on itself
      const R = 9.5 * k, pt = (j) => { const v = min(1, j / L), x = e.x + dx * k + sin(v * 4.4 + i) * 13 * way * k - dx * 0.2 * v * k, y = foot - min(j, L) * 0.96; if (j <= L) return [x, y]; const a = ((j - L) / (L * 0.38)) * 4.6, q = R * (1 - a / 6.4); return [x + hook * (R - q * cos(a)), y - q * sin(a)]; };
      const wide = (j) => max(0.9, fat * k * (1 - (j / (L * 1.4)) ** 1.5) * min(1, (n - j + 3) / 9));
      for (let j = floor(9 * k); j < n - 3; j += max(4, floor(8.5 * k))) { // thorns down both sides
        const [x, y] = pt(j), [x2, y2] = pt(j + 1), g = max(0.01, hypot(x2 - x, y2 - y)), s = (floor(j / max(4, floor(8.5 * k))) + i) % 2 ? 1 : -1, N = [-(y2 - y) / g * s, (x2 - x) / g * s], z = wide(j), tl = 4.4 * k * min(1, (n - j) / 12);
        for (let q = 0; q < tl; q += 0.5) { const h = (1 - q / tl) * 1.5 * k; for (let w = -h; w <= h; w += 0.5) buf.set(round(x + N[0] * (z + q) + (x2 - x) / g * w), round(y + N[1] * (z + q) + (y2 - y) / g * w), abs(w) > h - 0.6 ? "paper1" : "bone3"); }
      }
      for (const edge of [1, 0]) for (let j = 0; j <= n; j += 0.5) {
        const [x, y] = pt(j), z = wide(j) + edge, Z = floor(z);
        for (let b = -Z; b <= Z; b += 1) for (let a = -Z; a <= Z; a += 1) { if (a * a + b * b > z * z) continue; const X = round(x + a), Y = round(y + b); if (edge) { buf.set(X, Y, "ink"); continue; } const v = (a * 0.8 + b * 0.5) / max(1, z) + sin(j / (3.2 * k)) * 0.12 + (at(X, Y) - 0.5) * 0.24; buf.set(X, Y, v < -0.52 ? B[0] : v < -0.12 ? B[1] : v < 0.32 ? B[2] : v < 0.68 ? B[3] : B[4]); }
      }
      for (let j = floor(20 * k); j < min(n - 6, L); j += floor(24 * k)) { // a few leaves, folded down the middle
        const [x, y] = pt(j), s = (floor(j / floor(24 * k)) + i) % 2 ? 1 : -1, z = min(1, (n - j) / 14) * 9 * k;
        for (let q = 0; q < z; q += 1) { const h = sin(((q / z) ** 0.8) * Math.PI) * 3.2 * k; for (let w = -h; w <= h; w += 1) buf.set(round(x + s * (wide(j) * 0.8 + q)), round(y - q * 0.45 + w), abs(w) > h - 1 ? "wall1" : abs(w) < 0.6 ? "moss2" : w < 0 ? "moss3" : "leaf2"); }
      }
      const f = part(t, 0.34 + i * 0.04, 0.46 + i * 0.04) * (1 - back); if (!f) return; const [x, y] = pt(n); // the tip, alight
      for (let b = -7; b <= 7; b += 1) for (let a = -7; a <= 7; a += 1) { const d = hypot(a, b) / (6.5 * f); if (d < 1 && (1 - d) * 0.8 > at(round(x + a), round(y + b))) buf.set(round(x + a), round(y + b), "leaf3"); } buf.oval(round(x), round(y), 2 * f, 2 * f, "gold4");
    });
    heap(e.x - 15 * k, 17 * k, 6 * k); heap(e.x + 17 * k, 16 * k, 5 * k); heap(e.x + k, 14 * k, 8 * k);
    if (t > 0.34) for (let i = 0; i < 12; i += 1) { const u = part(t, 0.34 + r(i, 1) * 0.2, 1); if (u > 0 && u < 0.95) buf.rect(round(e.x + (r(i, e.seed) - 0.5) * 70 * k + sin(u * 8 + i) * 5), round(e.y + (24 - u * 66 * (0.5 + r(i, 4) * 0.5)) * k), 2, u < 0.6 ? 2 : 1, i % 3 ? "moss3" : "leaf3"); }
  },
};
