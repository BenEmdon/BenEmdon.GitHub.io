/*
  The Long Road to Dawnspire: the big half of the bosses' biggest attacks.

  fx.js does the dots (dust, darkness, notices). These are the things
  themselves, drawn in the inks of whoever they belong to (tools/dawnspire-art/lift/giants.py), moved about
  on top of the fight. t runs 0 to 1, and it lands at 0.47, when the picture
  shakes and the numbers come up.
*/
import { fill, soft } from "./dots.js?v=k3";
import { grain } from "./places.js?v=k3";

export const BIG = { landlord: ["claw"], tangle: ["root", "earth"], captain: ["sword"], undertow: ["wave"], pondman: ["hill"], umber: ["blaze"], becalyn: ["stare"] };
const part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const r = (n, k) => grain(n, k, 77);
const HIT = 0.47;

// draw(name, x, y, frame): one of the big drawings, by the middle of its foot.
const MOVE = {
  // It opens over your head, and then it's shut. The arm goes up out of the picture however tall that is.
  landlord(ctx, { t, draw, hx, hy, w }) {
    const down = part(t, 0.26, 0.38), slam = part(t, 0.42, HIT) ** 2, up = part(t, 0.78, 0.97) ** 2, D = ctx.D || 1;
    if (!down) return;
    const x = Math.max(hx + 10, 60) + (t > 0.38 && t < 0.42 ? Math.round(Math.sin(t * 900)) : 0), y = Math.round(hy + 2 - 76 - (1 - down) ** 2 * 190 + slam * 76 - up * 300);
    soft(ctx, x, hy, 40, "ink", 0.8 * down * (1 - up), 0.18);
    for (let n = 0; n < 9 && y - 128 / D * n - 60 > -128 / D; n += 1) { ctx.save(); ctx.translate(0, -(384 + n * 120) / D); draw("claw", x, y, 2); ctx.restore(); if (y - (384 + n * 120) / D < 0) break; }
    draw("claw", x, y, t < 0.445 ? 0 : 1);
    if (t > HIT) dust(ctx, x, hy, part(t, HIT, 0.8), w);
  },
  // Up from under the floor, at the back first. Each one stands where it came up, in the earth it threw out.
  tangle(ctx, { t, draw, w, hx, hy, floor }) {
    const D = ctx.D || 1, rows = [[Math.round(floor + (hy - floor) * 0.3), 96, 0], [Math.round(floor + (hy - floor) * 0.72), 138, 0.04], [hy + 12, 190, 0.09]];
    rows.forEach(([base, high, wait], row) => {
      const n = Math.ceil(w / (row === 1 ? 92 : row ? 86 : 64)), step = w / n;
      for (let i = 0; i < n; i += 1) {
        const k = i * 3 + row, late = r(k, 1) * 0.11 + wait, u = part(t, 0.1 + late, 0.32 + late), back = part(t, 0.77 + r(k, 2) * 0.08, 0.98) ** 2;
        if (!u) continue;
        const x = Math.round((i + 0.5 + (r(k, 4) - 0.5) * 0.5 + (row === 1 ? 0.35 : 0)) * step), b = base + Math.round((r(k, 5) - 0.5) * 9), tall = high + (r(k, 3) - 0.5) * 34, up = (1 - (1 - u) ** 3) * (1 + Math.sin(u * Math.PI) * 0.06) - back;
        if (row === 2 && Math.abs(x - hx) < 12) continue; // one doesn't stand on top of you: they come up round you
        soft(ctx, x + 8, b + 1, 34, "ink", 0.55 * Math.min(1, up * 2), 0.22);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, b); ctx.clip(); draw("root", x, b + 470 / D - Math.round(tall * Math.max(0, up)), (k * 7 + row) % 4); ctx.restore();
        if (up > 0.03) { const e = Math.round((1 - Math.min(1, up * 5)) * 26); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, b + 3); ctx.clip(); draw("earth", x, b + 3 + e, k % 2); ctx.restore(); }
        if (u < 1) for (let q = 0; q < 5; q += 1) { const v = u * (1.2 + r(k, 7 + q) * 0.5), a = (r(k, 12 + q) - 0.5) * 60; if (v < 1) { ctx.fillStyle = q % 2 ? "#452b22" : "#63402c"; const z = 2 + r(k, 17 + q) * 2; ctx.fillRect(x + a * v, b - Math.sin(v * Math.PI) * (26 + r(k, 22 + q) * 30), z, z); } }
      }
    });
  },
  // Up, where it catches the light, and then down on you, point first, and it stays there a moment.
  captain(ctx, { t, draw, w, hx, hy }) {
    const rise = 1 - (1 - part(t, 0.02, 0.22)) ** 3, fall = part(t, 0.4, HIT) ** 3, out = part(t, 0.76, 0.94) ** 2, x = Math.max(Math.round(hx + 6), 50) + (t > HIT && t < 0.6 ? Math.round(Math.sin(t * 420) * (1 - part(t, HIT, 0.6)) * 2) : 0), y = Math.round(hy + 16 - (1 - fall) * 104 - (1 - rise) * 330 - out * 340);
    soft(ctx, x, hy + 2, 12 + 22 * Math.max(fall, 0.3), "ink", 0.7 * rise * (1 - out), 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, -400, w, 400 + hy + 5); ctx.clip(); draw("sword", x, y); ctx.restore(); // the point's in the ground
    if (t > 0.2 && t < 0.4) { const g = y - 190 + Math.round(part(t, 0.2, 0.38) * 170), e = 1 / (ctx.D || 1); ctx.fillStyle = "#ffffff"; for (const [a, b] of [[7, 0], [0, 7], [2, 2], [4, 1], [1, 4]]) ctx.fillRect(x - 15 - a * e, g - b * e, (a * 2 + 1) * e, (b * 2 + 1) * e); } // the light runs down the edge
    if (t > HIT) { dust(ctx, x, hy + 2, part(t, HIT, 0.8), w); for (let q = 0; q < 4; q += 1) crack(ctx, x, hy + 5, q, part(t, HIT, 0.52) * (1 - part(t, 0.85, 1))); }
  },
  // The sea stands up, comes over, and takes its time leaving.
  undertow(ctx, { t, draw, w, h, hx, tick }) {
    const go = part(t, 0.06, HIT) ** 1.35, sink = part(t, 0.62, 0.95) ** 1.6, f = (tick >> 3) % 3, D = ctx.D || 1;
    if (!part(t, 0.06, 1)) return;
    const x = Math.round(w + 30 - go * (w + 30 - hx + 20) - part(t, HIT, 1) * 150), y = Math.round(h + 8 + sink * (h + 40) + Math.sin(t * 26) * 2);
    for (let i = Math.ceil((w - x) / (460 / D)); i >= 0; i -= 1) { ctx.save(); ctx.translate((i * 460) / D, 0); draw("wave", x, y, i ? f + 3 : f); ctx.restore(); }
    if (t > HIT && t < 0.78) for (let i = 0; i < 34; i += 1) { const u = part(t, HIT + r(i, 8) * 0.05, 0.7 + r(i, 9) * 0.08); if (!u || u >= 1) continue; const a = (0.1 + r(i, 5) * 0.8) * Math.PI, v = 40 + r(i, 6) * 90, z = Math.round((1 - u) * (2 + r(i, 7) * 4)); ctx.fillStyle = ["#f6ecd0", "#cad6dc", "#8cc4c0"][i % 3]; const X = hx + 10 + Math.cos(a) * v * u, Y = h - 60 - Math.sin(a) * v * 1.3 * u + u * u * 120; ctx.fillRect(X, Y, Math.max(1, z / 2), Math.max(1, z)); }
    if (sink) for (let i = 0; i < 4; i += 1) fill(ctx, i % 2 ? "blue3" : "ice3", 7 * (1 - part(t, 0.7 + i * 0.05, 1)), 0, h - 14 - i * 11 + Math.round(Math.sin(tick / 9 + i) * 2), w, 3); // what it leaves on the sand
  },
  // He's gone up. It gets dark, and there's a smell of ponds.
  pondman(ctx, { t, draw, w, hx, hy }) {
    const down = part(t, 0.24, HIT) ** 3, up = part(t, 0.72, 0.86) ** 2, x = Math.max(hx + 8, 66);
    if (!down || up >= 1) return;
    const squash = t > HIT && t < 0.6 ? Math.round(Math.sin(part(t, HIT, 0.6) * Math.PI * 2) * 4 * (1 - part(t, HIT, 0.6))) : 0;
    soft(ctx, x, hy + 5, 72, "ink", 0.85 * down * (1 - up), 0.2);
    draw("hill", x, Math.round(hy + 9 - (1 - down) * (hy + 30) - up * (hy + 170)) + squash);
    if (t > HIT) dust(ctx, x, hy + 6, part(t, HIT, 0.85), w);
  },
  // All you can see is his eye and what he's holding. Then he lets go of it.
  umber(ctx, { t, draw, hx, hy, tick, foe }) {
    const D = ctx.D || 1, [ex, ey] = foe && foe.eye || [hx + 100, hy - 80], [fx, fy] = foe && foe.fire || [ex - 8, ey];
    if (t > 0.08 && t < 0.56) { const v = part(t, 0.08, 0.3), dot = (k, x, y, a, b) => { ctx.fillStyle = k; ctx.fillRect(ex + x / D, ey + y / D, a / D, b / D); }; soft(ctx, ex, ey, 7 * v, "#ff9a30", 0.6 * v); dot("#b44a40", -4, -1, 8, 3); dot("#ff9a30", -3, -1, 6, 3); dot("#ffd048", -2, 0, 4, 1); if (v > 0.6) dot("#fff4b0", -1, 0, 2, 1); }
    for (let i = 0; i < 5; i += 1) { // thrown from his hand
      const u = part(t, 0.45 + i * 0.022, 0.55 + i * 0.022); if (!u || u >= 1) continue;
      const x = fx + (hx + (i - 2) * 9 - fx) * u, y = fy + (hy - 30 - fy) * u - Math.sin(u * Math.PI) * 30; soft(ctx, x, y - 12, 20, "#ff9a30", 0.55); draw("blaze", x, y, 6 + ((tick >> 2) + i) % 6);
    }
    const all = part(t, 0.54, 0.6) * (1 - part(t, 0.84, 0.95)); if (!all) return;
    soft(ctx, hx + 6, hy, 74, "#ff9a30", 0.62 * all, 0.22); soft(ctx, hx + 6, hy - 34, 56, "#ff9a30", 0.3 * all);
    for (const front of [0, 1]) for (let i = 0; i < 7; i += 1) { // and it takes, all round you
      const k = i * 2 + front, X = hx + 6 + (i - 3) * 15 + (r(k, 3) - 0.5) * 9 + (front ? 6 : 0), late = Math.abs(i - 3) * 0.018, u = part(t, 0.54 + late, 0.6 + late), gone = part(t, 0.78 + r(k, 5) * 0.08, 0.9 + r(k, 5) * 0.05); if (!u || gone >= 1) continue;
      const y = hy + (front ? 7 : -5) + Math.round((1 - u + gone) * 40), big = Math.abs(i - 3) < 2 + front * 0 && u > 0.5 && gone < 0.4; ctx.save(); ctx.beginPath(); ctx.rect(-80, -400, 900, 400 + hy + (front ? 7 : -5)); ctx.clip(); draw("blaze", X, y, ((tick >> 2) + k * 2) % 6 + (big ? 0 : 6)); ctx.restore();
    }
  },
  // Her own eye, where it is, and wider, and wider.
  becalyn(ctx, { t, draw, foe }) {
    if (!foe || !foe.eye || t < 0.12 || t > 0.82) return;
    const n = Math.min(7, Math.floor(part(t, 0.12, 0.46) * 8)) - Math.floor(part(t, 0.66, 0.82) * 8); if (n >= 0) draw("stare", foe.eye[0], foe.eye[1], n);
  },
};

// The ground, where something's come down on it.
function crack(ctx, x, y, n, u) {
  let [X, Y] = [x, y]; const way = [-1, 1, -0.6, 0.7][n], e = 1 / (ctx.D || 1); ctx.fillStyle = "#17131c";
  for (let i = 0; i < 26 * u; i += 1) { X += way * (1 + r(n * 31 + i, 2)); Y += (r(n * 17 + (i >> 1), 3) - (n > 1 ? 0.15 : 0.5)) * 1.3; const z = Math.max(1, 4 - i / 7); ctx.fillRect(X, Y, 2.4, z * e); }
}

// Dust going out along the ground both ways.
function dust(ctx, x, y, u, w) {
  if (u >= 1) return;
  for (let i = 0; i < 26; i += 1) { const s = i % 2 ? 1 : -1, far = (10 + r(i, 1) * 30 + (1 - (1 - u) ** 2) * (40 + r(i, 2) * Math.min(150, w * 0.4))) * s; soft(ctx, x + far, y - 2 - r(i, 3) * 16 * (0.4 + u) - u * 12, 5 + r(i, 4) * 8 + u * 6, ["paper2", "paper3", "paper1"][i % 3], (0.5 + r(i, 5) * 0.35) * (1 - u), 0.7); }
}

export function bigOne(ctx, id, look, o) {
  if (!MOVE[id] || !look || !BIG[id].every((n) => look.has(`big/${n}`))) return false;
  const draw = (name, x, y, frame = 0, flip = false) => look.draw(ctx, `big/${name}`, Math.round(x), Math.round(y), { frame, flip });
  MOVE[id](ctx, { ...o, draw });
  return true;
}
