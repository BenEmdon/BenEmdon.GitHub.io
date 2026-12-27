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

const INK = "#17131c";
// Every colour here is one of the game's own (tools/dawnspire-art/lift/palette.py). The bright ones are kept for magic, light and the rarest cards.
// face, light edge, dark edge
export const PAINT = {
  cobalt: ["#3a5282", "#86a6c8", "#26345c"], night: ["#2a3548", "#566680", "#1b2433"], deep: ["#18203c", "#3a5282", "#17131c"],
  sun: ["#d4a24c", "#f4e2ae", "#8a5424"], cream: ["#ead9b4", "#f6ecd0", "#b59c78"], coral: ["#b44a40", "#e2a48c", "#64202a"], mint: ["#567a48", "#a4ba7a", "#263d2c"], grey: ["#656674", "#a5a6a6", "#35323f"], glass: ["#1b2433", "#3d4b60", "#17131c"],
  fire: ["#8e2f32", "#cf7460", "#3c141c"], frost: ["#587aa8", "#b8cfde", "#26345c"], storm: ["#7c6290", "#ccb8cc", "#38284c"], root: ["#3a5a38", "#a4ba7a", "#18261f"], stone: ["#656674", "#a5a6a6", "#35323f"], light: ["#b57c34", "#e8c878", "#5c3418"], shadow: ["#57406e", "#a68cb0", "#201830"], crush: ["#656674", "#a5a6a6", "#35323f"], pierce: ["#63402c", "#c49c70", "#2b1a18"], ice: ["#587aa8", "#b8cfde", "#26345c"], lightning: ["#b57c34", "#f4e2ae", "#5c3418"], dark: ["#57406e", "#a68cb0", "#201830"], growth: ["#3a5a38", "#a4ba7a", "#18261f"], plain: ["#4b4a58", "#a5a6a6", "#241f2b"], bad: ["#5a2c44", "#b47080", "#201830"],
};
// What a box is edged with: the dark of it, the metal, its lit side, and the brightest dot of it.
const IRON = ["#1b2433", "#566680", "#a0b0c0", "#cad6dc"];
const METAL = { cream: ["#63402c", "#855a3a", "#c49c70", "#ead9b4"], sun: ["#5c3418", "#b57c34", "#f4e2ae", "#f6ecd0"], night: IRON, deep: IRON, glass: ["#1b2433", "#3d4b60", "#7789a0", "#a0b0c0"], cobalt: ["#5c3418", "#b57c34", "#e8c878", "#f4e2ae"] };
// Better cards get a second line round them.
const LINES = { 2: ["#cad6dc", "#7789a0"], 3: ["#e8c878", "#b57c34"], 4: ["#ffd048", "#b57c34"], 5: ["#b8f0ff", "#a68cb0"] };

const BIG = 12; // drawn this much bigger, so it stays sharp even where a browser smooths it
const made = {};
// A picture as an address, written out here by hand: there are two hundred of them before anybody sees the title,
// and asking a canvas for each took a third of a second. It's a PNG of a few colours where every dot is a run of the same.
const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k += 1) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const turned = (v, n) => { let r = 0; for (let i = 0; i < n; i += 1) r |= ((v >> i) & 1) << (n - 1 - i); return r; };
function bigger(w, h, by, put) {
  const px = new Uint8Array(w * h), inks = [null], fill = (a, b, v, n, m) => { for (let j = Math.max(0, b); j < Math.min(h, b + m); j += 1) for (let i = Math.max(0, a); i < Math.min(w, a + n); i += 1) px[j * w + i] = v; };
  put((a, b, k, n = 1, m = 1) => { let v = k ? inks.indexOf(k) : 0; if (v < 0) v = inks.push(k) - 1; fill(a, b, v, n, m); }, (a, b, n = 1, m = 1) => fill(a, b, 0, n, m));
  // Packed: a dot, and then how many more like it. A row that's the same as the one above is all noughts.
  const out = [0x78, 0x01]; let hold = 0, has = 0, A = 1, B = 0;
  const bits = (v, n) => { hold |= v << has; has += n; while (has > 7) { out.push(hold & 255); hold >>>= 8; has -= 8; } };
  const sign = (c) => (c < 144 ? bits(turned(48 + c, 8), 8) : c < 256 ? bits(turned(256 + c, 9), 9) : c < 280 ? bits(turned(c - 256, 7), 7) : bits(turned(c - 88, 8), 8));
  const run = (v, n) => {
    for (let i = 0; i < n; i += 1) { A += v; if (A > 65520) A -= 65521; B += A; if (B > 65520) B -= 65521; }
    sign(v); n -= 1;
    while (n > 0) { if (n < 3) { sign(v); n -= 1; continue; } const m = n > 258 ? (n < 261 ? n - 3 : 258) : n; let c = 28; while (LEN[c] > m) c -= 1; sign(257 + c); if (c > 7 && c < 28) bits(m - LEN[c], (c >> 2) - 1); bits(0, 5); n -= m; }
  };
  bits(1, 1); bits(1, 2);
  for (let y = 0; y < h; y += 1) {
    run(0, 1); for (let x = 0; x < w;) { let n = 1; while (x + n < w && px[y * w + x + n] === px[y * w + x]) n += 1; run(px[y * w + x], n * by); x += n; }
    for (let q = 1; q < by; q += 1) { run(2, 1); run(0, w * by); }
  }
  sign(256); if (has) bits(0, 8 - has); out.push(B >> 8, B & 255, A >> 8, A & 255);
  let s = "\x89PNG\r\n\x1a\n"; const four = (v) => String.fromCharCode(v >>> 24, (v >> 16) & 255, (v >> 8) & 255, v & 255);
  const part = (name, d) => { let c = 0xffffffff, t = name; for (let i = 0; i < d.length; i += 4096) t += String.fromCharCode(...d.slice(i, i + 4096)); for (let i = 0; i < t.length; i += 1) c = CRC[(c ^ t.charCodeAt(i)) & 255] ^ (c >>> 8); s += four(d.length) + t + four((c ^ 0xffffffff) >>> 0); };
  const [W, H] = [w * by, h * by]; part("IHDR", [0, 0, W >> 8, W & 255, 0, 0, H >> 8, H & 255, 8, 3, 0, 0, 0]);
  part("PLTE", inks.flatMap((k) => (k ? [1, 3, 5].map((n) => parseInt(k.slice(n, n + 2), 16)) : [0, 0, 0]))); part("tRNS", [0]); part("IDAT", out); part("IEND", []);
  return `url(data:image/png;base64,${btoa(s)})`;
}
const draw = (w, h, put) => bigger(w, h, BIG, put);

/* A box, carved like the cards: a dark line, a lit edge, and a piece of metal on each corner.
   n is what it's for: 4 a panel (five dots of edge), 3 a button (four), 2 anything tiny. CORNER is how far in its corners reach. */
const CORNER = { 4: 10, 3: 8, 2: 2 };
export function box(name, n = 3, { ring = 0, down = false } = {}) {
  const id = `${name}${n}${ring}${down}`;
  if (made[id]) return made[id];
  const [face, hi, lo] = PAINT[name], [dim, metal, lit, spark] = METAL[name] || [lo, face, hi, hi], better = LINES[ring];
  const s = CORNER[n] * 2 + 2, m = s - 1;
  return (made[id] = draw(s, s, (dot) => {
    for (let y = 0; y < s; y += 1) for (let x = 0; x < s; x += 1) {
      const u = Math.min(x, m - x), v = Math.min(y, m - y), d = Math.min(u, v), k = u + v, low = y > m / 2, far = x > m / 2, dim2 = low || (far && u < v);
      let c = null;
      if (n === 2) c = k < 1 ? null : d === 0 ? INK : d === 1 ? (low && v === 1 ? lo : v === 1 ? hi : face) : null;
      else if (n === 3) { // ink, metal, the edge of the face, and its shade
        if (k < 3) continue;
        const M = METAL[name];
        if (d === 0 || k === 3) c = INK; else if (d === 1) c = down ? (low ? metal : dim) : dim2 ? (M ? dim : lo) : M ? metal : hi; else if (d === 2) c = down ? (v === 2 && !low ? lo : face) : v === 2 ? (low ? lo : hi) : face; else if (d === 3 && low && v === 3 && !down) c = lo;
        if (M && u < 6 && v < 6 && k > 3 && k < 9 && d > 0) c = k === 8 ? dim : u === 2 && v === 2 ? spark : (k < 6 && !dim2) || (d === 1 && !dim2) ? lit : metal; // the piece on the corner
        if (M && k === 4 && d > 0) c = low || far ? metal : lit;
      } else {
        if (k < 3) continue;
        if (d === 0 || k === 3) c = INK; else if (d === 1) c = dim2 ? metal : lit; else if (d === 2) c = dim2 ? dim : metal; else if (d === 3) c = INK; else if (d === 4) c = name === "cream" ? (low ? lo : hi) : lo;
        if (name === "cream" && d > 4 && k > 11 && k < 17 && (x + y) % 2) c = lo; // the paper's gone dark in the corners
        if (u < 9 && v < 9 && k > 3 && k < 13 && d > 0) c = k === 12 || u === 8 || v === 8 ? INK : k === 11 ? dim : (u === 4 && v === 4) ? spark : (u === 5 && v === 4) || (u === 4 && v === 5) || (u === 5 && v === 5) ? dim : d === 1 || k < 6 ? (dim2 ? metal : lit) : metal; // with a rivet in it
      }
      if (better && d === 1) c = dim2 ? better[1] : better[0];
      if (c) dot(x, y, c);
    }
  }));
}

/* A card's frame: one build for all of them (a bar for the name, the picture, a panel for the words and a bar at the
   foot), carved in a colour of its own for every sort of hurt, with a piece on each corner.
   line, rail, the rail's lit side, corner piece, its lit side, name bar, name, panel, the panel's shaded corners, a better card's name */
const CARVED = {
  fire: ["#17131c", "#64202a", "#b44a40", "#b57c34", "#e8c878", "#3c141c", "#f6ecd0", "#ead9b4", "#d3bd94", "#e8c878"],
  ice: ["#17131c", "#26345c", "#587aa8", "#86a6c8", "#cad6dc", "#18203c", "#e4e0d2", "#cad6dc", "#a0b0c0", "#f4e2ae"],
  lightning: ["#17131c", "#3a5282", "#86a6c8", "#d4a24c", "#f4e2ae", "#a0b0c0", "#17131c", "#e4e0d2", "#c7c5bb", "#5c3418"],
  growth: ["#17131c", "#452b22", "#855a3a", "#7c9c5c", "#ccd4a0", "#263d2c", "#f6ecd0", "#ead9b4", "#ccd4a0", "#e8c878"],
  dark: ["#17131c", "#38284c", "#7c6290", "#a68cb0", "#ccb8cc", "#201830", "#e4e0d2", "#ccb8cc", "#a68cb0", "#e8c878"],
  crush: ["#17131c", "#4b4a58", "#84868f", "#a5a6a6", "#e4e0d2", "#4b4a58", "#f6ecd0", "#c7c5bb", "#a5a6a6", "#f4e2ae"],
  pierce: ["#17131c", "#35323f", "#855a3a", "#a67a50", "#dcc096", "#241f2b", "#ead9b4", "#d3bd94", "#b59c78", "#e8c878"],
  plain: ["#17131c", "#35323f", "#656674", "#8f7a5e", "#d3bd94", "#35323f", "#e4e0d2", "#e4e0d2", "#c7c5bb", "#e8c878"],
  bad: ["#17131c", "#38284c", "#86485e", "#86485e", "#d8a0a0", "#241f2b", "#f0ccc0", "#a5a6a6", "#84868f", "#f0ccc0"],
};
const BAD = [[9, 1], [10, 1], [17, 1], [1, 10], [1, 16], [2, 11], [11, 2], [18, 2]];
const url = (w, h, put) => bigger(w, h, FINE, put);
const FINE = 8;
export const EDGE = 11; // dots of corner on the frame, eight on what's inside it
export function frame(kind, tone, ring = 0) {
  const id = `f${kind}${tone}${ring}`;
  if (made[id]) return made[id];
  const [ink, rail, lit, piece, shine, bar, name, page, shade, up] = CARVED[tone] || CARVED.plain, S = EDGE * 2 + 1, better = LINES[ring];
  const brass = kind === "artifact" ? ["#b57c34", "#e8c878"] : [piece, shine];
  const out = url(S, S, (dot) => {
    for (let y = 0; y < S; y += 1) for (let x = 0; x < S; x += 1) {
      const [u, v] = [Math.min(x, S - 1 - x), Math.min(y, S - 1 - y)], d = Math.min(u, v), k = u + v, low = y > EDGE, far = x > EDGE;
      if (k < 3) continue;
      const dim2 = low || (far && u < v);
      let c = null;
      if (d === 0 || k === 3) c = ink; else if (d === 1) c = better ? (dim2 ? better[1] : better[0]) : dim2 ? rail : lit; else if (d === 2) c = rail; else if (d === 3) c = ink;
      if (kind === "junk" || kind === "curse") { if (BAD.some(([p, q]) => (p === x && q === y) || (S - 1 - p === x && S - 1 - q === y))) c = d === 1 ? ink : c; }
      // the piece on the corner: a square of its own metal with a rivet, stepped off on the inside
      if (u < 9 && v < 9 && k > 3 && k < 12 && d > 0) c = k === 11 || u === 8 || v === 8 ? ink : u === 3 && v === 3 ? brass[1] : (u === 4 && v === 3) || (u === 3 && v === 4) || (u === 4 && v === 4) ? rail : (d === 1 || k < 5) && !dim2 ? brass[1] : k === 10 ? rail : brass[0];
      if (c) dot(x, y, c);
    }
  });
  const inner = (fill, gilt) => url(17, 17, (dot) => {
    for (let y = 0; y < 17; y += 1) for (let x = 0; x < 17; x += 1) {
      const [u, v] = [Math.min(x, 16 - x), Math.min(y, 16 - y)], d = Math.min(u, v), k = u + v;
      if (fill) dot(x, y, k < 3 ? ink : k === 3 ? rail : v === 0 ? ink : k === 4 || (k < 9 && k > 3 && (x + y) % 2 && d < 4 && d > 0) || (v === 1 && y > 8) ? (gilt ? "#d4a24c" : shade) : gilt && k > 4 && d === 1 ? "#d4a24c" : gilt ? "#f4e2ae" : page);
      else if (v === 0 || k < 3) dot(x, y, ink); else if (k === 3) dot(x, y, d ? rail : lit); else if (k === 4) dot(x, y, ink);
    }
  });
  const gem = kind === "summon" ? [lit, piece, shine] : ring > 3 ? ["#b57c34", "#ffd048", "#fff4b0"] : ring === 3 ? ["#8a5424", "#d4a24c", "#f4e2ae"] : null;
  const jewel = gem ? url(11, 11, (dot) => { for (let y = 0; y < 11; y += 1) for (let x = 0; x < 11; x += 1) { const z = Math.abs(x - 5) + Math.abs(y - 5); if (z < 6) dot(x, y, z === 5 ? ink : z > 2 && (y > 5 || x > 5) ? gem[0] : z === 4 || (x === 4 && y === 4) ? gem[2] : gem[1]); } }) : "none";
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
      dot(x, y, z > r - 1.15 ? INK : z > r - 2.6 ? (lit ? hi : lo) : w > 20 && z > r - 4.2 ? face : w > 20 && z > r - 5.3 ? (lit ? lo : hi) : (b + a * 0.4 > r * 0.36 && (x + y) % 2) ? lo : b + a * 0.8 < -r * 0.62 && (x + y) % 2 ? hi : face);
    }
  }));
}

// The little tail under a speech box.
function tail(name) {
  const [face, , lo] = PAINT[name];
  return draw(13, 10, (dot) => { for (let y = 0; y < 10; y += 1) { const w = 13 - y; const x = y >> 1; dot(x, y, INK, w > 2 ? w : 2, 1); if (y < 9) dot(x + 1, y, face, w - 2, 1); if (y > 1 && y < 8) dot(x + w - 2, y, lo); } });
}

// Patterns that repeat.
function tiles() {
  return {
    bite: draw(4, 4, (dot) => { dot(0, 0, "#64202a", 4, 4); for (let i = 0; i < 4; i += 1) { dot(i, 3 - i, "#b44a40"); dot((i + 1) % 4, 3 - i, "#b44a40"); } }),
    fade: draw(4, 8, (dot) => { for (const [x, y] of [[0, 0], [2, 1], [0, 2], [2, 2], [1, 3], [3, 3], [0, 4], [2, 4], [1, 5], [3, 5], [0, 5], [0, 6], [1, 6], [2, 6], [0, 7], [1, 7], [2, 7], [3, 7]]) dot(x, y, "#17131c"); }),
    // dark blue stone, for what's behind everything: big blocks, laid crosswise, each a little worn
    veil: draw(48, 24, (dot) => { for (let y = 0; y < 24; y += 1) for (let x = 0; x < 48; x += 1) { const r = Math.floor(y / 12), u = (x + r * 12) % 24, v = y % 12, n = Math.floor((x + r * 12) / 24) % 2; dot(x, y, v === 11 || u === 23 ? "#17131c" : (v === 0 && u < 22) || (u === 0 && v < 10) ? "#26345c" : (u > (n ? 18 : 15) || v > 8) && (x + y) % 2 ? "#1b2433" : "#18203c"); } for (const [x, y] of [[5, 4], [6, 4], [6, 5], [31, 7], [32, 7], [20, 17], [20, 18], [41, 15], [42, 16]]) dot(x, y, "#1b2433"); }),
    paper: draw(30, 30, (dot) => { for (const [x, y, w] of [[3, 4, 3], [5, 5, 2], [19, 1, 2], [24, 10, 4], [25, 11, 2], [11, 15, 3], [1, 20, 2], [16, 23, 4], [17, 24, 2], [8, 27, 2], [26, 25, 2]]) dot(x, y, "#d3bd94", w); }),
    back: draw(14, 14, (dot) => { for (let y = 0; y < 14; y += 1) for (let x = 0; x < 14; x += 1) { const z = Math.abs(x - 6.5) + Math.abs(y - 6.5); dot(x, y, z < 2 ? (y < 7 ? "#f4e2ae" : "#b57c34") : z < 3 ? "#8a5424" : z > 5.5 && z < 7.5 ? "#18203c" : z >= 7.5 && (x + y) % 2 ? "#3a5282" : "#26345c"); } }),
    rule: draw(77, 9, (dot) => { for (let x = 0; x < 77; x += 1) { const z = Math.abs(x - 38); if (z > 8 && (z < 30 || x % 2)) { dot(x, 4, z < 20 ? "#e8c878" : "#b57c34"); dot(x, 5, "#17131c"); } } for (let y = 0; y < 9; y += 1) for (let x = 34; x < 43; x += 1) { const z = Math.abs(x - 38) + Math.abs(y - 4); if (z < 5) dot(x, y, z === 4 ? "#5c3418" : z < 2 && y < 5 ? "#f6ecd0" : y < 4 || (y === 4 && x < 38) ? "#e8c878" : "#b57c34"); } }),
    foil: draw(20, 20, (dot) => { dot(0, 0, "#f4e2ae", 20, 20); for (const [x, y] of [[3, 4], [13, 14]]) { dot(x, y - 1, "#f6ecd0"); dot(x - 1, y, "#f6ecd0", 3, 1); dot(x, y + 1, "#f6ecd0"); } dot(16, 3, "#e8c878"); dot(6, 12, "#e8c878"); }),
    ray: draw(4, 4, (dot) => { dot(0, 0, "#e8c878"); dot(2, 2, "#e8c878"); }),
  };
}

// All the boxes, as CSS. Made once, the first time anybody asks.
function sheet() {
  if (document.getElementById("kit-boxes")) return;
  const t = tiles();
  const rules = [`:root{${Object.entries({ ...t, frame: box("glass", 2) }).map(([k, v]) => `--k-${k}:${v}`).join(";")};${["sun", "night", "cobalt", "coral"].map((n) => `--o-${n}:${disc(n, 32)};--c-${n}:${disc(n, 16)}`).join(";")}}`];
  for (const n of ["cobalt", ...Object.keys(PAINT).filter((x) => x !== "cobalt")]) rules.push(`${{ cobalt: ".lf-btn,", sun: ".lf-btn--go,.lf-btn[aria-pressed='true'],.lf-tabs .is-on," }[n] || ""}.k-${n}{--b4:${box(n, 4)};--b3:${box(n, 3)};--b2:${box(n, 2)};--p3:${box(n, 3, { down: true })};--face:${PAINT[n][0]};--hi:${PAINT[n][1]};--lo:${PAINT[n][2]}}`);
  for (const n of ["cream", "night", "cobalt"]) rules.push(`.k-${n}.k-say{--tail:${tail(n)}}`);
  for (const r of Object.keys(LINES)) for (const n of ["crush", "pierce", "fire", "ice", "lightning", "dark", "growth", "plain", "bad"]) rules.push(`.k-${n}.k-ring${r}{--b3:${box(n, r > 3 ? 4 : 3, { ring: r })};--b4:${box(n, 4, { ring: r })}}`);
  const s = document.createElement("style");
  s.id = "kit-boxes";
  s.textContent = rules.join("\n");
  document.head.append(s);
}

/* How big a dot is. One rule for the whole game: the map's dots and the interface's are the same,
   and a fight's picture uses that size or one that goes into it a whole number of times.
   grain: real screen dots to one of the map's. A phone shows about eleven squares, 24 dots each; a big window about a whole room. */
export function grain(w, h, { real = window.devicePixelRatio || 1, whole = false } = {}) {
  const big = w > 900 && h > 600 && !whole;
  return Math.max(1, big ? Math.floor(0.05 + Math.max((w * real) / 876, Math.min((w * real) / 528, (h * real) / 384))) : Math.floor(0.25 + Math.min((w * real) / 270, (h * real) / 288)));
}
/* The interface's: the map's own, or twice that where it would be too small to read. */
export const wordsOn = (p, real = window.devicePixelRatio || 1) => p * Math.max(1, Math.ceil((1.25 * real) / p));
/* And in a fight, where a low window needs smaller ones to fit the cards under the picture. */
export function dotFor(w, h) {
  const real = window.devicePixelRatio || 1;
  let k = wordsOn(grain(w, h, { real }), real);
  if (w >= h * 1.05) while (k > 1 && (h * real) / k < 320 && (k - 1) / real >= 1) k -= 1;
  return { k, dot: k / real };
}

export function kit(root, { k } = {}) {
  sheet();
  const r = root.getBoundingClientRect();
  const real = window.devicePixelRatio || 1;
  const it = k ? { k, dot: k / real } : dotFor(r.width || 390, r.height || 780);
  root.classList.add("kit");
  // A hair over, never under: some browsers round a letter's width down, and 7.9999 would lose a whole pixel.
  root.style.setProperty("--d", `${it.dot + 0.00003}px`);
  // Three things side by side, in whole dots.
  root.style.setProperty("--third", `${(Math.min(94, Math.floor(((r.width || 390) / it.dot - 20) / 3)) & ~1) * it.dot}px`);
  root.classList.toggle("is-tall", (r.width || 390) < (r.height || 780) * 1.05);
  root.dot = it.dot;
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
