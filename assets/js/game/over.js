/*
  The Long Road to Dawnspire: GAME OVER. The dark comes in a dot at a time,
  the letters land one by one, and whoever fell is lying under them in the
  last of the light.
*/

import { Look } from "./look.js?v=k3";
import { bayer } from "./places.js?v=k3";

// Eight blocks by ten to a letter, four dots to a block.
const GLYPH = {
  G: [".######.", "########", "###..###", "###.....", "###.....", "###.####", "###.####", "###..###", "########", ".######."],
  A: ["..####..", ".######.", "###..###", "###..###", "###..###", "########", "########", "###..###", "###..###", "###..###"],
  M: ["##....##", "###..###", "########", "########", "########", "##.##.##", "##.##.##", "##....##", "##....##", "##....##"],
  E: ["########", "########", "###.....", "###.....", "######..", "######..", "###.....", "###.....", "########", "########"],
  O: [".######.", "########", "###..###", "###..###", "###..###", "###..###", "###..###", "###..###", "########", ".######."],
  V: ["###..###", "###..###", "###..###", "###..###", "###..###", "###..###", ".##..##.", ".######.", "..####..", "...##..."],
  R: ["#######.", "########", "###..###", "###..###", "#######.", "######..", "###.###.", "###..###", "###..###", "###..###"],
};
const SUN = ["#fff8d8", "#ffeda0", "#ffd458", "#f0a834", "#dc6a2c", "#b8383a"], SIDE = "#7c1f2c", DEEP = "#3c1024", INK = "#0c0a20"; // cast like the name on the title
const B = 4, [LW, LH] = [8 * B + 4, 10 * B + 10];
const made = new Map();
// One letter: a slope of sunset in dots, a light top edge, and a thick dark red side underneath.
function letter(ch) {
  if (made.has(ch)) return made.get(ch);
  const c = document.createElement("canvas"); [c.width, c.height] = [LW, LH]; const x = c.getContext("2d"), g = GLYPH[ch];
  const has = (i, j) => { const a = Math.floor(i / B), b = Math.floor(j / B), on = (p, q) => (g[q] || "")[p] === "#"; if (!on(a, b)) return false; const u = i - a * B, v = j - b * B; // the corners come off
    for (const [p, q, d] of [[-1, -1, u + v], [1, -1, B - 1 - u + v], [-1, 1, u + B - 1 - v], [1, 1, 2 * B - 2 - u - v]]) if (d < 2 && !on(a + p, b) && !on(a, b + q)) return false; return true; };
  const dot = (i, j, k) => { x.fillStyle = k; x.fillRect(i + 2, j + 2, 1, 1); };
  for (let j = -2; j < 10 * B + 8; j += 1) for (let i = -2; i < 8 * B + 2; i += 1) { let near = false; for (let q = -1; q <= 6 && !near; q += 1) for (const p of [-1, 0, 1]) if (has(i + p, j - q)) { near = true; break; } if (near) dot(i, j, INK); }
  for (let j = 0; j < 10 * B + 5; j += 1) for (let i = 0; i < 8 * B; i += 1) { if (has(i, j)) continue; for (let q = 1; q <= 5; q += 1) if (has(i, j - q)) { dot(i, j, q > 3 ? DEEP : SIDE); break; } }
  for (let j = 0; j < 10 * B; j += 1) for (let i = 0; i < 8 * B; i += 1) if (has(i, j)) { const v = (j / (10 * B)) * (SUN.length - 1) + (bayer(i, j) - 7.5) / 16; dot(i, j, !has(i, j - 1) ? "#ffffff" : !has(i - 1, j) ? SUN[Math.max(0, Math.round(v) - 1)] : SUN[Math.max(0, Math.min(SUN.length - 1, Math.round(v)))]); }
  made.set(ch, c); return c;
}
const WORDS = ["GAME", "OVER"];
export const LAND = 110; // between one letter and the next, in ms
export const FIRST = 620;

// Fills `el` with it. Returns a function that stops it.
export function over(el, { who = "her", gear = [], neck, still = false, dot: size = 2 } = {}) {
  const c = document.createElement("canvas"), x = c.getContext("2d"); el.prepend(c);
  const fit = () => { const w = Math.ceil(el.clientWidth / size), h = Math.ceil(el.clientHeight / size); if (c.width !== w || c.height !== h) { [c.width, c.height] = [w, h]; c.style.width = `${w * size}px`; c.style.height = `${h * size}px`; } x.imageSmoothingEnabled = false; return [w, h]; };
  const tiles = []; const shade = (n) => { if (!tiles[n]) { const t = document.createElement("canvas"); t.width = t.height = 4; const k = t.getContext("2d"); k.fillStyle = "#0a0818"; for (let j = 0; j < 4; j += 1) for (let i = 0; i < 4; i += 1) if (bayer(i, j) < n) k.fillRect(i, j, 1, 1); tiles[n] = x.createPattern(t, "repeat"); } return tiles[n]; };
  let raf = 0; const born = performance.now(); Look.want([`wee/hero-${who}`]);
  const step = () => {
    raf = requestAnimationFrame(step);
    const t = still ? 9999 : performance.now() - born, [w, h] = fit();
    x.clearRect(0, 0, w, h);
    // the dark, in sixteen steps, and a pool of light that's the last to go
    x.fillStyle = shade(Math.min(16, Math.floor(t / 26))); x.fillRect(0, 0, w, h);
    const mid = Math.round(w / 2), low = Math.round(h * 0.68);
    if (t > 380) {
      const k = Math.min(1, (t - 380) / 300);
      for (const [r, col, v] of [[46, "#241a4c", 1.5], [32, "#4a2f5c", 1.4], [18, "#8c5464", 1.1]]) { x.fillStyle = col; const rx = r * k * 1.5, ry = r * k * 0.42; for (let j = -Math.floor(ry); j <= ry; j += 1) for (let i = -Math.floor(rx); i <= rx; i += 1) { const d = Math.sqrt((i / rx) ** 2 + (j / ry) ** 2); if ((1 - d) * v * 2 > (bayer(mid + i, low + j) + 0.5) / 16) x.fillRect(mid + i, low + j, 1, 1); } }
      Look.draw(x, `wee/hero-${who}`, mid + 4, low + 4, { act: "fall", frame: 18, gear, neck });
    }
    const big = Math.max(1, Math.floor(Math.min((w - 12) / (4 * LW), (h * 0.5) / (2 * LH)))), top = Math.round(h * 0.4 - LH * big);
    WORDS.forEach((word, r) => [...word].forEach((ch, i) => {
      const u = (t - FIRST - (r * 4 + i) * LAND) / 150; if (u < 0) return;
      const drop = u < 1 ? -Math.round((1 - u) ** 2 * 46) : u < 1.5 ? 2 : 0, lx = mid + (i - 2) * LW * big, ly = top + r * LH * big + drop;
      x.drawImage(letter(ch), lx, ly, LW * big, LH * big);
      if (u >= 1 && u < 3) { x.fillStyle = "#ffe9a0"; for (let n = 0; n < 6; n += 1) x.fillRect(Math.round(lx + LW * big * 0.5 + (n - 2.5) * (5 + u * 5)), Math.round(ly + LH * big - 6 - Math.abs(Math.sin(n * 2.3)) * 9 * (u - 1) + (u - 1) ** 2 * 5), 1, 1); }
    }));
  };
  step();
  return () => cancelAnimationFrame(raf);
}
