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

const INK = "#1c1636";
// face, light edge, dark edge
export const PAINT = {
  cobalt: ["#2843b8", "#5a78e6", "#182a7c"], night: ["#241d49", "#3d3472", "#171233"], deep: ["#161a4e", "#2c3a92", "#0f1138"],
  sun: ["#f6c54a", "#ffe9a8", "#c98a26"], cream: ["#fff2d2", "#fffdf2", "#dcc394"], coral: ["#ea6554", "#ffa08c", "#a63446"], mint: ["#4fae78", "#8fe0a6", "#2c7458"], grey: ["#8b84a8", "#b4aeca", "#5f5880"], glass: ["#191338", "#352b63", "#100c26"],
  fire: ["#dd6637", "#ffa264", "#97362e"], frost: ["#4295cc", "#8fd3f2", "#29609a"], storm: ["#8460cc", "#b99bf2", "#523a94"], root: ["#4b9746", "#8bcc68", "#2c6440"], stone: ["#85796c", "#b3a792", "#574c50"], light: ["#d09a2c", "#ffd873", "#93622a"], shadow: ["#5a478e", "#8c78c4", "#362a62"], crush: ["#96694a", "#c79a70", "#5f3f34"], pierce: ["#6c7f9c", "#a9bccf", "#43516e"], ice: ["#4295cc", "#8fd3f2", "#29609a"], lightning: ["#d09a2c", "#ffd873", "#93622a"], dark: ["#5a478e", "#8c78c4", "#362a62"], growth: ["#4b9746", "#8bcc68", "#2c6440"], plain: ["#9c866a", "#c9b48f", "#6c5848"], bad: ["#8a2f5a", "#c45a88", "#561c42"],
};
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

/* A box: ink round the outside, corners knocked off, light from above.
   n is how many dots of edge, 4 for a panel, 3 for a button or card, 2 for anything tiny. */
export function box(name, n = 3, { ring = 0, down = false } = {}) {
  const id = `${name}${n}${ring}${down}`;
  if (made[id]) return made[id];
  const [face, hi, lo] = PAINT[name];
  const s = n * 2 + 2;
  return (made[id] = draw(s, s, (dot, rub) => {
    dot(0, 0, INK, s, s);
    dot(1, 1, face, s - 2, s - 2);
    if (n > 2) {
      dot(1, 1, down ? lo : hi, s - 2, 1);
      dot(1, s - 2, down ? face : lo, s - 2, 1);
      if (n > 3 && !down) dot(1, s - 3, lo, s - 2, 1);
    }
    if (ring) { const [a, b] = LINES[ring]; dot(1, 1, a, s - 2, 1); dot(1, 1, a, 1, s - 2); dot(s - 2, 1, b, 1, s - 2); dot(1, s - 2, b, s - 2, 1); if (n > 3) { dot(2, 2, INK, s - 4, 1); dot(2, s - 3, INK, s - 4, 1); dot(2, 2, INK, 1, s - 4); dot(s - 3, 2, INK, 1, s - 4); } }
    const cut = n > 2 ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]];
    for (const [a, b] of cut) for (const [x, y] of [[a, b], [s - 1 - a, b], [a, s - 1 - b], [s - 1 - a, s - 1 - b]]) rub(x, y);
    if (n > 2) for (const [x, y] of [[1, 1], [s - 2, 1], [1, s - 2], [s - 2, s - 2]]) dot(x, y, INK);
  }));
}

/* A card, cut to the shape of what it is, so you can tell them apart before you
   read a word. How many dots are missing down each column, from the corner in. */
const SHAPES = {
  strike: [[7, 6, 5, 4, 3, 2, 1, 0, 0, 0], [7, 6, 5, 4, 3, 2, 1, 0, 0, 0]], // a blade, both ends cut
  guard: [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0], [9, 7, 6, 5, 4, 3, 2, 1, 1, 0]], // a shield
  spell: [[8, 6, 4, 3, 2, 2, 1, 1, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]], // an arched window
  summon: [[5, 3, 1, 0, 0, 1, 2, 3, 3, 3], [4, 2, 1, 1, 0, 0, 0, 0, 0, 0]], // two ears
  artifact: [[6, 6, 6, 3, 3, 3, 0, 0, 0, 0], [6, 6, 6, 3, 3, 3, 0, 0, 0, 0]], // cut like a stone
  trap: [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 2, 4, 2, 0, 2, 4, 2, 0, 1]], // teeth
  charm: [[3, 1, 1, 0, 0, 0, 0, 1, 1, 2], [6, 4, 3, 2, 1, 1, 0, 0, 0, 0]], // a heart, near enough
  potion: [[8, 8, 8, 7, 5, 4, 3, 2, 0, 0], [4, 2, 1, 1, 0, 0, 0, 0, 0, 0]], // a bottle
  curse: [[3, 1, 2, 0, 1, 0, 2, 0, 1, 0], [2, 4, 1, 3, 0, 1, 0, 2, 0, 1]], // torn
  junk: [[1, 0, 1, 0, 0, 0, 1, 0, 0, 0], [0, 1, 0, 0, 1, 0, 0, 0, 1, 0]],
};
const EDGE = 10; // dots of corner
const FINE = 8;
export function frame(kind, tone, ring = 0) {
  const id = `f${kind}${tone}${ring}`;
  if (made[id]) return made[id];
  const [T, B] = SHAPES[kind] || SHAPES.junk;
  const [face, hi, lo] = PAINT[tone] || PAINT.plain;
  const s = EDGE * 2 + 2;
  const from = (x) => Math.min(x, s - 1 - x, EDGE - 1);
  const level = new Int8Array(s * s); // 0 outside, 1 ink, 2 the line inside it, 3 the next, 4 the middle
  const at = (x, y) => (x < 0 || y < 0 || x >= s || y >= s ? 0 : level[y * s + x]);
  for (let y = 0; y < s; y += 1) for (let x = 0; x < s; x += 1) level[y * s + x] = y >= T[from(x)] && s - 1 - y >= B[from(x)] ? 4 : 0;
  for (const n of [1, 2, 3]) {
    const rim = [];
    for (let y = 0; y < s; y += 1) for (let x = 0; x < s; x += 1) if (at(x, y) === 4 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) < n)) rim.push(y * s + x);
    for (const i of rim) level[i] = n;
  }
  const c = document.createElement("canvas");
  c.width = s * FINE; c.height = s * FINE;
  const x2 = c.getContext("2d");
  const line = LINES[ring];
  for (let y = 0; y < s; y += 1) for (let x = 0; x < s; x += 1) {
    const l = at(x, y);
    if (!l) continue;
    const up = at(x, y - 1) < l || (at(x - 1, y) < l && at(x, y + 1) >= l);
    const down = at(x, y + 1) < l || at(x + 1, y) < l;
    x2.fillStyle = l === 1 ? INK : l === 2 ? (line ? (up ? line[0] : line[1]) : up && at(x, y - 1) < l ? hi : down && at(x, y + 1) < l ? lo : face) : l === 3 && ring > 3 ? INK : face;
    x2.fillRect(x * FINE, y * FINE, FINE, FINE);
  }
  return (made[id] = `url(${c.toDataURL("image/png")})`);
}

/* Small signs of our own, nine dots square. */
const SIGNS = {
  card: "..kkkkkk./.kwwwwwk./.kwbbbwk./.kwbbbwk./.kwbbbwk./.kwwwwwk./.kwwwwwk./.kkkkkkk./.........",
  energy: "..kkkkk../.kyyyyyk./kywwyyyok/kywyyyyok/kyyyyyyok/kyyyyyyok/kyyyyyook/.kyooook./..kkkkk..",
  spell: "....k..../...kyk.../...kyk.../.kkywykk./kyywwwyyk/.kkywykk./...kyk.../...kyk.../....k....",
  summon: "........./..kk.kk../.kwwkwwk./kkwwkwwkk/kwkkkkkwk/kwkwwwkwk/.kkwwwkk./..kwwwk../...kkk...",
  artifact: "........./.kkkkkkk./kbwbwbwbk/kwbbbbbbk/.kbbbbbk./..kbbbk../...kbk.../....k..../.........",
  potion: "...kkk.../...kwk.../...kwk.../..kkwkk../.kwwwwwk./.kppppwk./.kpppppk./..kkkkk../.........",
  trap: "k.k.k.k.k/kkkkkkkkk/kwkwkwkwk/.wwwwwww./......... /.wwwwwww./kwkwkwkwk/kkkkkkkkk/k.k.k.k.k",
  charm: ".kk...kk./kyyk.kyyk/kyk...kyk/kyk...kyk/kyk...kyk/kyyk.kyyk/.kyykyyk./..kyyyk../...kkk...",
  heart: ".kk...kk./krrk.krrk/krwrkrrrk/krrrrrrrk/.krrrrrk./..krrrk../...krk.../....k..../.........",
  curse: "..kkkkk../.kwwwwwk./kwwwwwwwk/kwkkwkkwk/kwkkwkkwk/.kwwkwwk./..kwwwk../..kwkwk../..kkkkk..",
  attack: ".......kk/......kwk/.....kwk./....kwk../k..kwk.../kkkwk..../.kok...../kokkk..../kk..k....",
  star: "....k..../...kyk.../...kyk.../kkkyyykkk/kyyywyyyk/.kyyyyyk./..kyyyk../.kyykyyk./.kkk.kkk.",
  all: ".k..k..k./kwkkwkkwk/kwkkwkkwk/kwkkwkkwk/kwkkwkkwk/kwkkwkkwk/.k..k..k./kbkkbkkbk/.k..k..k.",
};
const DYE = { k: INK, w: "#ffffff", b: "#5a9be6", y: "#f6c54a", o: "#c98a26", p: "#a06ae0", r: "#ea6554" };
export function sign(name) {
  const rows = (SIGNS[name] || SIGNS.star).replace(/ /g, "").split("/");
  const c = document.createElement("canvas");
  c.width = 9; c.height = 9;
  const x = c.getContext("2d");
  rows.forEach((r, y) => [...r].forEach((k, i) => { if (DYE[k]) { x.fillStyle = DYE[k]; x.fillRect(i, y, 1, 1); } }));
  return c;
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
      dot(x, y, z > r - 1.15 ? INK : z > r - 2.3 ? (b < -a * 0.4 ? hi : lo) : (b + a * 0.4 > r * 0.36 && (x + y) % 2) ? lo : face);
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
    fade: draw(4, 6, (dot) => { for (const [x, y] of [[0, 0], [2, 1], [0, 2], [2, 2], [1, 3], [3, 3], [0, 4], [1, 4], [2, 4], [0, 5], [1, 5], [2, 5], [3, 5]]) dot(x, y, "#1b2064"); }),
    veil: draw(2, 2, (dot) => { dot(0, 0, "#141040", 2, 2); dot(0, 0, "#1b1650"); dot(1, 1, "#1b1650"); }),
    back: draw(12, 12, (dot) => { dot(0, 0, "#2843b8", 12, 12); for (let y = 0; y < 12; y += 1) for (let x = 0; x < 12; x += 1) { const z = Math.abs(x - 5.5) + Math.abs(y - 5.5); if (z < 2) dot(x, y, "#ffd98a"); else if (z > 4.5 && z < 6.5) dot(x, y, "#1d3192"); else if (z >= 6.5 && (x + y) % 2) dot(x, y, "#3a57cc"); } }),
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
  root.style.setProperty("--third", `${Math.min(76, Math.floor(((r.width || 390) / it.dot - 18) / 3)) * it.dot}px`);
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
