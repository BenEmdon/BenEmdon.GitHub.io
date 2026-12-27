/*
  The Long Road to Dawnspire: what moves in the temples. Light going along
  the Wardens' floor, a beat at a time, and the wheels behind their walls.
  Everything that stands still in there is painted once, by land.js.
*/
import { T } from "./castle.js?v=k3";
import { fine, prick, MAP } from "./fine.js?v=k3";
import { css, dith } from "./tiles.js?v=k3";

export const isTemple = (look) => String(look).startsWith("temple-");
const kept = new Map(), once = (key, f) => { if (!kept.has(key)) kept.set(key, f()); return kept.get(key); };

// From under each one, square across to the way up, and on to the door. In squares of the map.
function lines(p) {
  const main = p.exits[0]; if (!main) return [];
  const m = main.x + ((main.w || 1) - 1) / 2;
  return p.foes.filter((f) => f.still).map((f) => { const [x, y] = f.home, q = m + (x < m ? -1.45 : 1.45); return [[x, y], [q, y], [q, 1.6]]; }).filter((L) => L[0][1] > 2);
}
// The light going along them, a beat at a time. Whoever draws the dark wants to know where it is.
export function beats(p, tick) {
  if (p.look !== "temple-wardens") return [];
  return lines(p).map((L, n) => {
    const long = L.slice(1).map(([x, y], i) => Math.abs(x - L[i][0]) + Math.abs(y - L[i][1])), all = long[0] + long[1], u = ((tick / 13 + n * 5) % (all + 7));
    if (u > all) return null;
    return u < long[0] ? [L[0][0] + Math.sign(L[1][0] - L[0][0]) * u, L[0][1], true] : [L[1][0], L[1][1] - (u - long[0]), false];
  }).filter(Boolean);
}
export function pulse(ctx, p, tick, { PX, PY }) {
  const at = (q, d) => (q + d + 0.5) * T;
  for (const [x, y, flat] of beats(p, tick)) for (const [k, l, w] of [["blue:6", 11, 3], ["frost:0", 9, 1], ["frost:1", 4, 1]]) { ctx.fillStyle = css(k); if (flat) prick(ctx, at(x, PX), at(y, PY), -l, -(w >> 1), l * 2, w); else prick(ctx, at(x, PX), at(y, PY), -(w >> 1), -l, w, l * 2); }
  // The ring in each plate comes and goes, round by round.
  const on = Math.floor(tick / 9) % 8; ctx.fillStyle = css("frost:0");
  for (const f of p.foes) if (f.still) for (const s of [0, 4]) { const [i, j, w, h] = [[-6, -11, 13, 1], [7, -10, 6, 1], [14, -5, 1, 10], [7, 9, 6, 1], [-6, 10, 13, 1], [-13, 9, 6, 1], [-15, -5, 1, 10], [-13, -10, 6, 1]][(on + s) % 8]; prick(ctx, at(f.home[0], PX), at(f.home[1], PY), i, j, w, h); }
}

// Behind the walls the whole tower's going round. Wheels, one driving the next.
const COG = ["ink:0", "slate:1", "slate:2", "slate:4", "slate:6"];
const cog = (r0, n, k) => once(`cog${r0},${n},${k}`, () => {
  const r = Math.round(r0 * MAP), R = r + 7, turn = (k / 6) * ((Math.PI * 2) / n), is = (i, j) => { const d = Math.hypot(i, j); if (d > R - 0.5) return 0; const t = (Math.atan2(j, i) + turn) / (Math.PI * 2), tooth = ((t * n) % 1 + 1) % 1; if (d > r) return tooth < 0.5 ? 1 : 0; if (d > r * 0.72 || d < r * 0.3) return 1; const arm = ((t * 5) % 1 + 1) % 1; return Math.abs(arm - 0.5) * d * 1.256 < r * 0.09 + 1 ? 1 : 0; };
  return fine(R * 2 + 1, R * 2 + 1, (a, b) => { const [i, j] = [a - R, b - R]; if (!is(i, j)) return 0; const d = Math.hypot(i, j), edge = !is(i - 1, j) || !is(i + 1, j) || !is(i, j - 1) || !is(i, j + 1), lit = !is(i - 1, j - 1) || !is(i - 2, j - 2), v = 1.9 - ((i + j) / R) * 0.7 + (lit ? 0.9 : 0) - (d > r * 0.72 && d < r * 0.77 ? 1 : 0), f = Math.floor(v); return d < 4 ? "frost:0" : d < 6.5 ? "blue:5" : edge ? COG[0] : COG[Math.max(1, Math.min(4, f + (v - f > dith(a, b) ? 1 : 0)))]; });
});
// All of them, one at a time, before anybody's there (mapview.js, ready).
export const cogs = () => [0, 1, 2, 3, 4, 5].flatMap((k) => [() => cog(38, 20, k), () => cog(22, 12, k)]);
export function wheels(ctx, p, tick, { PX, PY, top, end }) {
  const a = (1 + PX) * T, b = (2 + PY) * T - 49, c = (p.w - 1 + PX) * T, d = (p.h - 1 + PY) * T + 20, W = (p.w + PX * 2) * T;
  for (const [edge, up] of [[b, true], [d, false]]) {
    if (up ? edge < top : edge > end) continue;
    ctx.save(); ctx.beginPath(); if (up) ctx.rect(0, 0, W, edge); else ctx.rect(0, edge, W, 400); ctx.clip();
    // A big one, a small one, a big one: each turns the other way from the last, and as many teeth a second.
    for (let n = -3, m = (a + c) / 2; n <= 3; n += 1) {
      const big = n % 2 === 0, r = big ? 38 : 22, teeth = big ? 20 : 12, k = Math.floor(tick / 9 + (big ? 0 : 3)) % 6, s = cog(r, teeth, big ? k : 5 - k), y = edge + (up ? -1 : 1) * (big ? 20 : 31);
      ctx.drawImage(s, Math.round(m + n * 62) - Math.round(s.width / 3), y - Math.round(s.width / 3));
    }
    ctx.restore();
  }
  // On a wide screen, down both sides as well.
  if (PX > 8) for (const right of [false, true]) {
    const edge = right ? c + 14 : a - 14; ctx.save(); ctx.beginPath(); ctx.rect(right ? edge : 0, b, right ? W - edge : edge, d - b); ctx.clip();
    for (let n = 0, y = b + 46; y < d + 20; n += 1, y += 62) { if (y < top - 50 || y > end + 50) continue; const big = n % 2 === 0, k = Math.floor(tick / 9 + (big ? 0 : 3)) % 6, s = cog(big ? 38 : 22, big ? 20 : 12, big === right ? k : 5 - k); ctx.drawImage(s, edge + (right ? 1 : -1) * (big ? 24 : 34) - Math.round(s.width / 3), Math.round(y) - Math.round(s.width / 3)); }
    ctx.restore();
  }
}

const EYES = { "temple-wardens": ["#ffd0c0", "#f0402c"], "temple-forest": ["#e8ffa0", "#9cf07c"], "temple-desert": ["#fff4b0", "#ffb040"], "temple-seaside": ["#e4ffff", "#6ce8f0"], "temple-field": ["#fff8c8", "#ffd04c"] };
export const glow = (look) => EYES[look][1];
