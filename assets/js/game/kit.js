/*
  The kit: every button, box and bar in the game, made of the same dots as
  the picture behind it. Style names are in kit.css.

    import { kit, dotFor } from "./kit.js";
    const { k, dot } = kit(root);          // the scene fills `root`
    kit(root, { k: 4 });                   // or the scene has picked its own

  k is how many real screen dots make one of ours, always a whole number.
  `dot` is the same in CSS pixels, and is --d for everything inside root:
  width: calc(var(--d) * 20) is twenty dots.

  Everything rests on the same size of dot. Things may tilt, bounce and
  slide on top of that, and that's done with transforms, so nothing gets
  drawn twice.
*/

const INK = "#0c0e20";
// face, light edge, dark edge
export const PAINT = {
  cobalt: ["#20429e", "#6c9cec", "#10245c"], night: ["#1a2148", "#4a62aa", "#0e1230"], deep: ["#121a42", "#33509c", "#0b1030"],
  sun: ["#eab038", "#ffeaa0", "#9a5c1c"], cream: ["#efdcb0", "#fff4d6", "#c09a60"], coral: ["#c8423a", "#ff9c7c", "#741a2c"], mint: ["#429c52", "#a2e07c", "#1c5c3e"], grey: ["#6e747e", "#aab0b4", "#3e444e"], glass: ["#11152e", "#3c4c80", "#0a0c1e"],
  fire: ["#c84a1c", "#ffa850", "#7a1e12"], frost: ["#2f78c8", "#a8dcf8", "#1a4488"], storm: ["#7a54bc", "#c0a0f0", "#46307e"], root: ["#43882e", "#a0d060", "#215028"], stone: ["#6e747e", "#b4b8b6", "#3e444e"], light: ["#d09a2c", "#ffe078", "#8a5a1c"], shadow: ["#4c367e", "#9a7ed4", "#281a4c"], crush: ["#6e747e", "#b4b8b6", "#3e444e"], pierce: ["#5c4c46", "#c89868", "#322a2c"], ice: ["#2f78c8", "#a8dcf8", "#1a4488"], lightning: ["#d8a828", "#fff08c", "#8c5c14"], dark: ["#4c367e", "#9a7ed4", "#281a4c"], growth: ["#43882e", "#a0d060", "#215028"], plain: ["#5a5860", "#a8a48c", "#36343c"], bad: ["#7c2c50", "#c87498", "#451430"],
};
// What a box is edged with: the dark of it, the metal, its lit side, and the brightest dot of it.
const METAL = { cream: ["#5c3a20", "#96643a", "#d8a468", "#ffe0a8"], sun: ["#7a4614", "#c4862a", "#ffe694", "#fffbdc"], night: ["#1c3474", "#456cb8", "#9cc4f0", "#ffffff"], deep: ["#1c3474", "#456cb8", "#9cc4f0", "#ffffff"], glass: ["#1c3474", "#3c5ca0", "#86acdc", "#e8f4ff"], cobalt: ["#7a4614", "#d09a34", "#ffd970", "#fff6c0"] };
// Better cards get a second line round them.
const LINES = { 2: ["#a9d4ff", "#4c84cc"], 3: ["#ffdf7a", "#c98a26"], 4: ["#ffae6a", "#8a3a9c"], 5: ["#9cecff", "#ff8fc0"] };

const BIG = 12; // drawn this much bigger, so it stays sharp even where a browser smooths it
const made = {};
function draw(w, h, put) {
  const c = document.createElement("canvas");
  c.width = w * BIG;
  c.height = h * BIG;
  const x = c.getContext("2d");
  put((a, b, k, n = 1, m = 1) => { x.fillStyle = k; x.fillRect(a * BIG, b * BIG, n * BIG, m * BIG); }, (a, b, n = 1, m = 1) => x.clearRect(a * BIG, b * BIG, n * BIG, m * BIG));
  return `url(${c.toDataURL("image/png")})`;
}

/* A box, carved like the cards: a dark line, a lit edge, and a piece of metal on each corner.
   n is how many dots of edge, 4 for a panel, 3 for a button, 2 for anything tiny. CORNER is how far in its corners reach. */
const CORNER = { 4: 8, 3: 6, 2: 2 };
export function box(name, n = 3, { ring = 0, down = false } = {}) {
  const id = `${name}${n}${ring}${down}`;
  if (made[id]) return made[id];
  const [face, hi, lo] = PAINT[name], [dim, metal, lit, spark] = METAL[name] || [lo, face, hi, "#ffffff"], better = LINES[ring];
  const s = CORNER[n] * 2 + 2, m = s - 1;
  return (made[id] = draw(s, s, (dot) => {
    for (let y = 0; y < s; y += 1) for (let x = 0; x < s; x += 1) {
      const u = Math.min(x, m - x), v = Math.min(y, m - y), d = Math.min(u, v), k = u + v, low = y > m / 2, far = x > m / 2, side = low ? v <= u || !far : far && u < v;
      let c = null;
      if (n === 2) c = k < 1 ? null : d === 0 ? INK : d === 1 ? (low && v === 1 ? lo : v === 1 ? hi : face) : null;
      else if (n === 3) {
        if (k < 2) continue;
        c = d === 0 || k === 2 ? INK : d === 1 ? (down ? (v === 1 && !low ? lo : face) : v === 1 ? (low ? lo : hi) : far ? lo : hi) : d === 2 ? (low && v === 2 && !down ? lo : face) : null;
        if (u > 2 && u < 5 && v > 2 && v < 5 && k < 8) c = METAL[name] ? (u === 3 && v === 3 ? (down ? metal : spark) : k === 7 ? metal : null) : null; // a stud
        if (k === 3) c = METAL[name] ? (low || far ? metal : lit) : c;
      } else {
        if (k < 2) continue;
        if (d === 0 || k === 2) c = INK; else if (d === 1) c = low || (far && u < v) ? metal : lit; else if (d === 2) c = dim; else if (d === 3) c = name === "cream" ? hi : lo;
        if (name === "cream" && d > 3 && k > 9 && k < 14 && (x + y) % 2) c = lo; // the paper's gone dark in the corners
        if (u < 7 && v < 7 && k > 2 && k < 10 && d > 0) c = k === 9 || u === 6 || v === 6 ? INK : u === 1 && v === 1 ? metal : (low ? k > 4 && k < 7 : k < 6) && u < 5 && v < 5 ? (k < 5 && !low && !far ? spark : lit) : metal;
        if (u > 6 && v > 6) c = null;
      }
      if (better && d === 1) c = low || (far && u < v) ? better[1] : better[0];
      if (c) dot(x, y, c);
    }
  }));
}

/* A card's frame: one build for all of them (a bar for the name, the picture, a panel for the words and a bar at the
   foot), carved in a colour of its own for every sort of hurt, with a piece on each corner.
   line, rail, the rail's lit side, corner piece, its lit side, name bar, name, panel, the panel's shaded corners, a better card's name */
const CARVED = {
  fire: ["#1c0808", "#8c2a12", "#d8581c", "#ee8a2c", "#ffd070", "#5a160e", "#ffeccc", "#f6e0ba", "#dcae7c", "#ffd84e"],
  ice: ["#081030", "#1c3c92", "#4a86e0", "#a8d0f4", "#ffffff", "#142a6c", "#eef8ff", "#e2ecf6", "#b0c8e4", "#b0ffd0"],
  lightning: ["#0a1026", "#1c4c9c", "#4a86cc", "#f2cc2c", "#fff6a0", "#c6ccd2", "#141a30", "#f2f4e0", "#ccd2b8", "#1a6c34"],
  growth: ["#160e0a", "#44361c", "#7c7440", "#8a9a44", "#c8cc7c", "#26441e", "#f6f0c8", "#eee4b8", "#ccb87c", "#c6ff8a"],
  dark: ["#0a0612", "#382460", "#6c50a4", "#8e74c8", "#ccb4f0", "#201238", "#ecdcff", "#cabcd6", "#9c86b2", "#b0ffd0"],
  crush: ["#12161c", "#4c525a", "#80868c", "#a4a8a8", "#dcdcd0", "#50575e", "#f8f2d8", "#dcd6b8", "#b2aa88", "#d0ffa8"],
  pierce: ["#0c0c12", "#38343c", "#7a583e", "#a87850", "#dcae80", "#28272f", "#f4e4c8", "#dcc49c", "#b4986c", "#c6ff9a"],
  plain: ["#121016", "#48464e", "#74727a", "#a8986a", "#e4d8a0", "#36343c", "#f0ecdc", "#d2c8a0", "#a0946a", "#c6ff9a"],
  bad: ["#0a0408", "#3a182a", "#6c2846", "#8e3e5c", "#c47490", "#200a16", "#f6d6de", "#c2a6ac", "#8e6a76", "#ffd0a0"],
};
const BAD = [[7, 1], [8, 1], [14, 1], [1, 8], [1, 13], [2, 9], [6, 2], [15, 2]];
const url = (w, h, put) => { const c = document.createElement("canvas"); c.width = w * FINE; c.height = h * FINE; const x = c.getContext("2d"); put((a, b, k, n = 1, m = 1) => { if (k) { x.fillStyle = k; x.fillRect(a * FINE, b * FINE, n * FINE, m * FINE); } else x.clearRect(a * FINE, b * FINE, n * FINE, m * FINE); }); return `url(${c.toDataURL("image/png")})`; };
const FINE = 8;
export const EDGE = 9; // dots of corner on the frame, six on what's inside it
export function frame(kind, tone, ring = 0) {
  const id = `f${kind}${tone}${ring}`;
  if (made[id]) return made[id];
  const [ink, rail, lit, piece, shine, bar, name, page, shade, up] = CARVED[tone] || CARVED.plain, S = EDGE * 2 + 1, better = LINES[ring];
  const brass = kind === "artifact" ? ["#b08c3c", "#f4dc8c"] : [piece, shine];
  const out = url(S, S, (dot) => {
    for (let y = 0; y < S; y += 1) for (let x = 0; x < S; x += 1) {
      const [u, v] = [Math.min(x, S - 1 - x), Math.min(y, S - 1 - y)], d = Math.min(u, v), k = u + v, low = y > EDGE, far = x > EDGE;
      if (k < 2) continue;
      let c = null;
      if (d === 0 || k === 2) c = ink; else if (d === 1) c = better ? (low || (far && u < v) ? better[1] : better[0]) : low || (far && u < v) ? rail : lit; else if (d === 2) c = better ? rail : ink;
      if (kind === "junk" || kind === "curse") { if (BAD.some(([p, q]) => (p === x && q === y) || (S - 1 - p === x && S - 1 - q === y))) c = d === 1 ? ink : c; }
      // the piece on the corner: a square of its own metal, stepped off on the inside
      if (u < 7 && v < 7 && k > 2 && k < 9 && d > 0) c = k === 8 || (u === 6 || v === 6) ? ink : (low ? k > 5 : k < 5) && !(u > 4 || v > 4) ? brass[1] : u === 1 && v === 1 ? brass[1] : brass[0];
      if (c) dot(x, y, c);
    }
  });
  const inner = (fill, gilt) => url(13, 13, (dot) => {
    for (let y = 0; y < 13; y += 1) for (let x = 0; x < 13; x += 1) {
      const [u, v] = [Math.min(x, 12 - x), Math.min(y, 12 - y)], d = Math.min(u, v), k = u + v;
      if (fill) dot(x, y, k < 2 ? ink : k === 2 ? rail : v === 0 ? ink : k === 3 || (k < 7 && k > 2 && (x + y) % 2 && d < 3 && d > 0) || (v === 1 && y > 6) ? (gilt ? "#e0a838" : shade) : gilt && k > 3 && (d === 1) ? "#e0a838" : gilt ? "#ffe8a4" : page);
      else if (v === 0 || k < 2) dot(x, y, ink); else if (k === 2) dot(x, y, d ? rail : lit); else if (k === 3) dot(x, y, ink);
    }
  });
  const gem = kind === "summon" ? [lit, piece, shine] : ring > 3 ? ["#8a3a9c", "#ff8fc0", "#fff0fa"] : ring === 3 ? ["#a86414", "#f6c54a", "#fff6c0"] : null;
  const jewel = gem ? url(9, 9, (dot) => { for (let y = 0; y < 9; y += 1) for (let x = 0; x < 9; x += 1) { const z = Math.abs(x - 4) + Math.abs(y - 4); if (z < 5) dot(x, y, z === 4 ? ink : z === 3 && (y > 4 || x > 4) ? gem[0] : z < 2 && y < 4 ? gem[2] : x < 4 && y < 5 ? gem[2] : gem[1]); } }) : "none";
  return (made[id] = `--fo:${out};--fa:${inner(false)};--fp:${inner(true)};--fg:${inner(true, true)};--gem:${jewel};--ink:${ink};--rail:${rail};--lit:${lit};--bar:${bar};--nm:${name};--page:${page};--up:${up};--shade:${shade}`);
}

// A round thing: energy, what a card costs.
export function disc(name, w) {
  const id = `o${name}${w}`;
  if (made[id]) return made[id];
  const [face, hi, lo] = PAINT[name];
  return (made[id] = draw(w, w, (dot) => {
    const r = w / 2;
    for (let y = 0; y < w; y += 1) for (let x = 0; x < w; x += 1) {
      const [a, b] = [x + 0.5 - r, y + 0.5 - r];
      const z = Math.hypot(a, b);
      if (z > r - 0.1) continue;
      const lit = b < -a * 0.4;
      dot(x, y, z > r - 1.15 ? INK : z > r - 2.4 ? (lit ? hi : lo) : w > 20 && z > r - 3.5 ? face : w > 20 && z > r - 4.6 ? (lit ? lo : hi) : (b + a * 0.4 > r * 0.36 && (x + y) % 2) ? lo : b + a * 0.8 < -r * 0.62 && (x + y) % 2 ? hi : face);
    }
  }));
}

// The little tail under a speech box.
function tail(name) {
  const [face, , lo] = PAINT[name];
  return draw(10, 8, (dot) => { for (let y = 0; y < 8; y += 1) { const w = 10 - y; const x = y >> 1; dot(x, y, INK, w > 2 ? w : 2, 1); if (y < 6) dot(x + 1, y, y ? face : lo, w - 2, 1); if (y < 2) dot(x + 1, y, face, w - 2, 1); } });
}

// Patterns that repeat.
function tiles() {
  return {
    bite: draw(4, 4, (dot) => { dot(0, 0, "#7a2550", 4, 4); for (let i = 0; i < 4; i += 1) { dot(i, 3 - i, "#d4506a"); dot((i + 1) % 4, 3 - i, "#d4506a"); } }),
    fade: draw(4, 6, (dot) => { for (const [x, y] of [[0, 0], [2, 1], [0, 2], [2, 2], [1, 3], [3, 3], [0, 4], [1, 4], [2, 4], [0, 5], [1, 5], [2, 5], [3, 5]]) dot(x, y, "#0b0f28"); }),
    // dark blue stone, for what's behind everything
    veil: draw(26, 16, (dot) => { for (let y = 0; y < 16; y += 1) for (let x = 0; x < 26; x += 1) { const r = y >> 3, u = (x + r * 13) % 26, v = y % 8; dot(x, y, v === 7 || u === 25 ? "#0b0e26" : v === 0 || u === 0 ? "#1a2150" : (u > 17 || v > 4) && (x + y) % 2 ? "#121739" : "#151b42"); } }),
    paper: draw(24, 24, (dot) => { for (const [x, y, w] of [[2, 3, 3], [4, 4, 2], [15, 1, 2], [19, 8, 4], [20, 9, 2], [9, 12, 3], [1, 16, 2], [13, 18, 4], [14, 19, 2], [6, 21, 2], [21, 20, 2]]) dot(x, y, "#e6d0a0", w); }),
    back: draw(12, 12, (dot) => { for (let y = 0; y < 12; y += 1) for (let x = 0; x < 12; x += 1) { const z = Math.abs(x - 5.5) + Math.abs(y - 5.5); dot(x, y, z < 2 ? (y < 6 ? "#ffe694" : "#c4862a") : z > 4.5 && z < 6.5 ? "#0e1a4c" : z >= 6.5 && (x + y) % 2 ? "#2c4ca8" : "#1c3280"); } }),
    rule: draw(61, 7, (dot) => { for (let x = 0; x < 61; x += 1) { const z = Math.abs(x - 30); if (z > 6 && (z < 24 || x % 2)) { dot(x, 3, z < 16 ? "#ffd970" : "#c4862a"); dot(x, 4, "#0b0e26"); } } for (let y = 0; y < 7; y += 1) for (let x = 27; x < 34; x += 1) { const z = Math.abs(x - 30) + Math.abs(y - 3); if (z < 4) dot(x, y, z === 3 ? "#7a4614" : z < 2 && y < 4 ? "#fff6c0" : y < 4 ? "#ffd970" : "#d09a34"); } }),
    foil: draw(16, 16, (dot) => { dot(0, 0, "#ffe9a8", 16, 16); for (const [x, y] of [[2, 3], [10, 11]]) { dot(x, y - 1, "#fffbe6"); dot(x - 1, y, "#fffbe6", 3, 1); dot(x, y + 1, "#fffbe6"); } dot(13, 2, "#f6c54a"); dot(5, 9, "#f6c54a"); }),
    ray: draw(4, 4, (dot) => { dot(0, 0, "#f6c54a"); dot(2, 2, "#f6c54a"); }),
  };
}

// All the boxes, as CSS. Made once, the first time anybody asks.
function sheet() {
  if (document.getElementById("kit-boxes")) return;
  const t = tiles();
  const rules = [`:root{${Object.entries({ ...t, frame: box("glass", 2) }).map(([k, v]) => `--k-${k}:${v}`).join(";")};${["sun", "night", "cobalt", "coral"].map((n) => `--o-${n}:${disc(n, 26)};--c-${n}:${disc(n, 13)}`).join(";")}}`];
  for (const n of ["cobalt", ...Object.keys(PAINT).filter((x) => x !== "cobalt")]) rules.push(`${{ cobalt: ".lf-btn,", sun: ".lf-btn--go,.lf-btn[aria-pressed='true'],.lf-tabs .is-on," }[n] || ""}.k-${n}{--b4:${box(n, 4)};--b3:${box(n, 3)};--b2:${box(n, 2)};--p3:${box(n, 3, { down: true })};--face:${PAINT[n][0]};--hi:${PAINT[n][1]};--lo:${PAINT[n][2]}}`);
  for (const n of ["cream", "night", "cobalt"]) rules.push(`.k-${n}.k-say{--tail:${tail(n)}}`);
  for (const r of Object.keys(LINES)) for (const n of ["crush", "pierce", "fire", "ice", "lightning", "dark", "growth", "plain", "bad"]) rules.push(`.k-${n}.k-ring${r}{--b3:${box(n, r > 3 ? 4 : 3, { ring: r })};--b4:${box(n, 4, { ring: r })}}`);
  const s = document.createElement("style");
  s.id = "kit-boxes";
  s.textContent = rules.join("\n");
  document.head.append(s);
}

/* How big a dot is here. Tall screens get about 210 to 260 across, wide ones
   at least 460 by 310. Always whole screen dots, so nothing's ever uneven. */
export function dotFor(w, h) {
  const real = window.devicePixelRatio || 1;
  const k = w < h * 1.05 ? Math.floor((w * real) / 212) : Math.floor(Math.min((h * real) / 310, (w * real) / 460));
  const least = real < 1.5 && w >= 360 ? 2 : 1; // an old screen's own dots are too small to read one by one
  return { k: Math.max(least, k), dot: Math.max(least, k) / real };
}

export function kit(root, { k } = {}) {
  sheet();
  const r = root.getBoundingClientRect();
  const real = window.devicePixelRatio || 1;
  const it = k ? { k, dot: k / real } : dotFor(r.width || 390, r.height || 780);
  root.classList.add("kit");
  root.style.setProperty("--d", `${it.dot}px`);
  // Three things side by side, in whole dots.
  root.style.setProperty("--third", `${(Math.min(76, Math.floor(((r.width || 390) / it.dot - 18) / 3)) & ~1) * it.dot}px`);
  root.classList.toggle("is-tall", (r.width || 390) < (r.height || 780) * 1.05);
  return it;
}

/* ---------- a few words about whatever you're looking at ---------- */

// Anything with data-tip="..." inside root. A mouse resting on it, the keyboard
// landing on it, or a finger on it if it isn't a button.
export function tips(root) {
  if (root.tipped) return;
  root.tipped = true;
  const box = document.createElement("span");
  box.className = "k-tag k-night k-tip";
  box.setAttribute("role", "tooltip");
  box.hidden = true;
  let on = null;
  let timer = 0;
  const hide = () => { on = null; box.hidden = true; clearTimeout(timer); };
  const show = (e) => {
    if (on === e) return;
    on = e;
    box.textContent = e.dataset.tip;
    if (box.parentNode !== root) root.append(box);
    box.hidden = false;
    const d = parseFloat(window.getComputedStyle(root).getPropertyValue("--d")) || 2;
    const [r, a, b] = [root, e, box].map((x) => x.getBoundingClientRect());
    const snap = (v) => Math.round(v / d) * d;
    const x = Math.max(2 * d, Math.min(r.width - b.width - 2 * d, a.left - r.left + (a.width - b.width) / 2));
    const y = a.top - r.top - b.height - 3 * d;
    box.style.left = `${snap(x)}px`;
    box.style.top = `${snap(y < 2 * d ? a.bottom - r.top + 3 * d : y)}px`;
  };
  const at = (e) => { const t = e.target.closest && e.target.closest("[data-tip]"); return t && root.contains(t) && t.dataset.tip ? t : null; };
  root.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse") return; const t = at(e); clearTimeout(timer); if (t) timer = setTimeout(() => { if (t.isConnected) show(t); }, on ? 0 : 180); else hide(); });
  root.addEventListener("pointerleave", hide);
  root.addEventListener("pointerdown", (e) => { hide(); if (e.pointerType === "mouse") return; const t = at(e); if (t && !e.target.closest("button")) { show(t); timer = setTimeout(hide, 2600); } });
  root.addEventListener("focusin", (e) => { const t = at(e); if (t && t.matches(":focus-visible")) show(t); else hide(); });
  root.addEventListener("focusout", hide);
}

/* ---------- things that move ---------- */

const still = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A number that runs up to where it's going, and kicks when it lands.
export function count(e, to, ms = 260) {
  const from = Number(e.textContent) || 0;
  cancelAnimationFrame(e.counting);
  if (still() || from === to) { e.textContent = to; return; }
  let t0 = 0;
  const tick = (t) => {
    t0 = t0 || t;
    const u = Math.min(1, (t - t0) / ms);
    e.textContent = Math.round(from + (to - from) * (1 - (1 - u) ** 2));
    if (u < 1) e.counting = requestAnimationFrame(tick); else kick(e);
  };
  e.counting = requestAnimationFrame(tick);
}
export function kick(e, name = "is-kick") { e.classList.remove(name); void e.offsetWidth; e.classList.add(name); }

// Something held by a finger: it hurries after it, leans the way it's going and
// swings back. to(x, y) is how far from home, s how big it is while it's held.
export class Lean {
  constructor(e, s = 1.06) { Object.assign(this, { e, s, x: 0, y: 0, tx: 0, ty: 0, a: 0, z: 1, on: false }); }
  to(x, y) { this.tx = x; this.ty = y; if (!this.on) { this.on = true; requestAnimationFrame(() => this.step()); } }
  step() {
    if (!this.on) return;
    const go = still() ? 1 : 0.42;
    const v = (this.tx - this.x) * go;
    this.x += v;
    this.y += (this.ty - this.y) * go;
    this.z += (this.s - this.z) * go;
    this.a += (Math.max(-16, Math.min(16, v * 1.1)) - this.a) * 0.3;
    this.e.style.transform = `translate(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px) rotate(${still() ? 0 : this.a.toFixed(2)}deg) scale(${this.z.toFixed(3)})`;
    requestAnimationFrame(() => this.step());
  }
  drop() { this.on = false; this.e.style.transform = ""; }
}
