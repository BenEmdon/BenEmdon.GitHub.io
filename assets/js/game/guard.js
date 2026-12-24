/*
  The Long Road to Dawnspire: the Wardens, once the light's back on.

  They stand along the first bit of the way home, one each side. Nobody told
  them to. Red eyes mean go away and blue eyes mean good evening. As you
  come past, each one looks at you and then puts its head down.

  Drawn here till there's a drawing called map/<name>, which takes over.
*/
import { spare } from "./slack.js?v=k3";
import { bayer } from "./places.js?v=k3";

const [LINE, LOW, MID, HIGH, PALE] = ["#0c1424", "#2c3c54", "#4c607c", "#7c94b0", "#b0c4dc"];
const [DEEP, BLUE, GLOW] = ["#1c4c94", "#4ca4f0", "#c4f0ff"];
const W = 40, H = 54, X0 = 20, Y0 = 51;
const kept = new Map();

function paint(kind, side, bow, beat, red) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), box = (k, a, b, w, h) => { x.fillStyle = k; x.fillRect(a, b, w, h); };
  // Something round and heavy, lit from the top left. half(v) is how wide it is, v from 0 at the top to 1.
  const pot = (cx, top, tall, half) => {
    for (const edge of [1, 0]) for (let j = -edge; j < tall + edge; j += 1) {
      const v = Math.max(0, Math.min(1, j / (tall - 1))), r = Math.round(half(v)) + edge;
      if (edge) { box(LINE, cx - r, top + j, r * 2 + 1, 1); continue; }
      for (let i = -r; i <= r; i += 1) { const q = 0.66 - (i / (r + 1)) * 0.42 - (v - 0.35) * 0.5, n = q * 4 + (bayer(cx + i, top + j) - 8) / 14; box(n > 3.5 ? PALE : n > 2.4 ? HIGH : n > 1.2 ? MID : LOW, cx + i, top + j, 1, 1); }
    }
  };
  const ball = (cx, cy, r, s = 1) => pot(cx, cy - Math.round(r * s), Math.round(r * s) * 2 + 1, (v) => r * Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 2)));
  const face = side === "u" ? 0 : side === "l" ? -1 : side === "r" ? 1 : 2; // 2 is looking at you
  const lit = beat === 0 ? BLUE : beat === 1 ? "#70bcf8" : "#98d8ff";
  const core = (cx, cy, r) => { if (!face) { box(LINE, cx - 1, cy - 3, 3, 6); box(HIGH, cx, cy - 2, 1, 4); box(LINE, cx - 3, cy - 5, 7, 3); box(PALE, cx - 2, cy - 4, 5, 1); return; } const a = cx + (face === 2 ? 0 : face * 5); for (let j = -r - 1; j <= r + 1; j += 1) for (let i = -r - 1; i <= r + 1; i += 1) { const d = Math.hypot(i, j); if (d <= r + 0.9) box(d > r - 0.1 ? LINE : j === 0 ? DEEP : d < r - 1.4 || i + j < -r ? GLOW : lit, a + i, cy + j, 1, 1); } };
  const eyes = (cx, cy, w) => { if (!face) return; const o = face === 2 ? 0 : face * 3; if (bow) { for (const s of [-1, 1]) if (face === 2 || s === face) box(BLUE, cx + o + (s < 0 ? -w - 1 : 2), cy + 2, w, 1); return; } for (const s of [-1, 1]) if (face === 2 || s === face) { box(red ? "#c42814" : BLUE, cx + o + (s < 0 ? -w - 1 : 2), cy, w, 3); box(red ? "#ff8848" : GLOW, cx + o + (s < 0 ? -w : 2), cy, w - 1, 2); } };
  const cells = (cx, y, r) => { for (let i = -r; i <= r; i += 3) { const sag = Math.round(1.6 * (1 - (i / r) ** 2)); box(LINE, cx + i - 1, y - 1 + sag, 4, 5); box((i + 30 + beat * 3) % 9 < 3 ? GLOW : lit, cx + i, y + sag, 2, 3); } };
  const arm = (s, y) => { const a = X0 + s * 14; ball(a, y, 3); ball(a + s, y + 6, 3); ball(a + s, y + 12, 3); box(LINE, a + s - 1, y + 14, 1, 2); box(LINE, a + s + 1, y + 14, 1, 2); };
  const nod = bow ? 3 : 0;
  for (const s of [-1, 1]) pot(X0 + s * 6, Y0 - 4, 4, (v) => 3.4 + v * 1.4);
  if (kind === 1) { // four pots high, and thin
    pot(X0, 34, 14, (v) => 5.5 + Math.sin(v * Math.PI) * 4.5); arm(-1, 32); arm(1, 32); cells(X0, 36, 8);
    pot(X0, 22, 13, (v) => 3 + Math.sin(v * Math.PI) * 5); core(X0, 28, 3);
    pot(X0, 8 + nod, 13, () => 6.4); if (face) box("#0a1020", X0 - 5, 12 + nod, 11, 6); eyes(X0, 13 + nod, 3); pot(X0, 2 + nod, 7, (v) => 1 + v * 8.4);
  } else if (kind === 2) { // a stove with its doors shut
    arm(-1, 28); arm(1, 28); pot(X0, 14 + nod, 35 - nod, (v) => 13.4 * Math.min(1, 0.52 + v * 1.7)); 
    if (face) { const a = X0 + (face === 2 ? 0 : face * 2); box(LINE, a - 9, 21 + nod, 19, 26 - nod); box(LOW, a - 8, 22 + nod, 8, 24 - nod); box(LOW, a + 1, 22 + nod, 8, 24 - nod); box(MID, a - 8, 22 + nod, 8, 1); box(MID, a + 1, 22 + nod, 8, 1); eyes(a, 26 + nod, 5); }
    core(X0, 38, 4); pot(X0 + 6, 8 + nod, 7, () => 3);
  } else { // a jar with a lid on
    pot(X0, 21, 27, (v) => 8 + Math.sin(Math.min(1, v * 1.5) * Math.PI * 0.62) * 5.4 - Math.max(0, v - 0.6) * 9); arm(-1, 27); arm(1, 27); cells(X0, 23, 9); core(X0, 34, 4);
    pot(X0, 11 + nod, 9, () => 7); if (face) box("#0a1020", X0 - 6, 14 + nod, 13, 6); eyes(X0, 15 + nod, 4); pot(X0, 7 + nod, 7, (v) => 4 + Math.sqrt(v) * 6);
  }
  return c;
}

// Feet at x, y. dir: which way it's looking. bow: head down. red: still at it.
export function guard(ctx, x, y, tick, { kind = 0, dir = "d", bow = false, red = false } = {}) {
  const beat = [0, 0, 1, 2, 2, 1][Math.floor(tick / 16 + kind * 2) % 6], key = `${kind}${dir}${bow}${beat}${red}`;
  if (!kept.has(key)) { spare(); kept.set(key, paint(kind, dir, bow, beat, red)); }
  ctx.fillStyle = "rgba(8,12,28,.4)"; ctx.fillRect(x - 13, y - 1, 27, 3); ctx.fillRect(x - 10, y + 2, 21, 1);
  ctx.drawImage(kept.get(key), x - X0, y - Y0);
}
