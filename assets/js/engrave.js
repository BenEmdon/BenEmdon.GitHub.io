/*
  Experiment (engraved): a closing landscape drawn as a line engraving.

  The idea comes from footers Ben liked on 2026-12-16: one ink on paper,
  cobalt on cream, a big etched scene bleeding off the bottom of the
  page. The scene here is our own and is drawn in code, not loaded as an
  image: the meadow's cast in a new medium. A lone tree on a rise, a hazy
  far ridge with the small tower on it, a path winding down to the
  viewer with one walker on it, long etched clouds, and grass tufts in
  the foreground.

  How it draws: every region has a tone (how much ink it wants) and a
  family of lines that follows its form. The sky's lines run flat, the
  ridge's lines follow the ridge, the land's lines follow the hills and
  flatten toward the viewer, the canopy is cross-hatched on a slant.
  Each line is a ribbon whose width swells with the tone under it, so a
  dark region is thick lines that nearly touch and a light one is
  hairlines: the way a burin cuts a plate. The canvas holds ink only;
  the paper is the page behind it, so the theme swaps both for free.

  Ink colour is read from the figure's resolved `color`, the same trick
  dither.js uses for the portrait, and the scene re-inks when the theme
  moves under it. It arrives in pulled strips on the site's 75ms step,
  left to right like a print coming off a press; reduced motion gets it
  in one cut.

  Optional: data-engraving-rays adds a sunburst of fine rays behind the
  ridge, aimed at a vanishing point that steps to follow the pointer.
*/

import { announceBootTask } from "./boot-tasks.js";

/* ---------- noise ---------- */

function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function vnoise(x, y, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, y, seed, octaves = 3) {
  let f = 0;
  let amp = 0.5;
  let fr = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    f += amp * vnoise(x * fr, y * fr, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    fr *= 2;
  }
  return f / norm;
}

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ---------- the scene ---------- */

// Everything is laid out in CSS pixels of the canvas box, so the scene
// keeps its proportions at any width; the box's height follows its
// width in CSS (clamped), and the land is placed by fractions of it.
function buildScene(w, h) {
  // Line spacing grows a little on wide screens so the plate does not
  // turn to mush on a big monitor, and shrinks on a phone.
  const grain = clamp(w / 1400, 0.75, 1.25);

  const ridge = (x) => {
    const u = x / w;
    return (
      h *
      (0.41 +
        0.034 * Math.sin(u * 6.1 + 1.2) +
        0.02 * Math.sin(u * 15.3 + 0.4) +
        0.009 * Math.sin(u * 37 + 2.1))
    );
  };
  const hillA = (x) => h * (0.6 - 0.14 * Math.exp(-(((x / w - 0.27) / 0.15) ** 2)));
  const hillB = (x) => h * (0.65 - 0.085 * Math.exp(-(((x / w - 0.82) / 0.16) ** 2)));
  const land = (x) =>
    Math.min(hillA(x), hillB(x)) + h * 0.004 * Math.sin((x / w) * 47 + 0.5);
  const landSlope = (x) => (land(x + 3) - land(x - 3)) / 6;

  // The tree stands just past the crest of the left rise.
  const treeX = w * 0.3;
  const treeBase = land(treeX) + 2;
  const canopyR = Math.min(h * 0.12, w * 0.06);
  const canopyCy = treeBase - h * 0.24;
  const blobs = [
    [0, 0, 1],
    [-0.9, 0.35, 0.72],
    [0.95, 0.3, 0.75],
    [-0.45, -0.55, 0.7],
    [0.5, -0.5, 0.72],
    [0, -0.95, 0.55],
    [-1.45, 0.75, 0.45],
    [1.5, 0.7, 0.45],
  ].map(([dx, dy, r]) => [treeX + dx * canopyR, canopyCy + dy * canopyR, r * canopyR]);
  const canopyBox = {
    x0: treeX - canopyR * 2.2,
    x1: treeX + canopyR * 2.2,
    y0: canopyCy - canopyR * 1.7,
    y1: canopyCy + canopyR * 1.4,
  };
  function inCanopy(x, y) {
    if (x < canopyBox.x0 || x > canopyBox.x1 || y < canopyBox.y0 || y > canopyBox.y1) {
      return false;
    }
    const wob = (fbm(x / 16, y / 16, 5) - 0.5) * 0.55;
    for (const [cx, cy, r] of blobs) {
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d + wob < 1) return true;
    }
    return false;
  }
  const trunkHalf = (y) => {
    const s = clamp((treeBase - y) / (treeBase - canopyCy));
    return h * (0.014 - 0.007 * s) + (y > treeBase - 8 ? (y - treeBase + 8) * 0.5 : 0);
  };
  function inTrunk(x, y) {
    if (y > treeBase || y < canopyCy) return false;
    return Math.abs(x - treeX - Math.sin((treeBase - y) / 22) * 2) < trunkHalf(y);
  }

  // The path: from the tree's foot down to the bottom edge, widening
  // with perspective. pathAt(y) gives its centre and half width.
  const pathTop = treeBase + 3;
  function pathAt(y) {
    const s = clamp((y - pathTop) / (h - pathTop));
    return {
      cx: w * (0.31 + 0.22 * s * s + 0.025 * Math.sin(s * 6 + 0.4)),
      half: 1.5 + w * 0.05 * s * s + 6 * s,
    };
  }
  function inPath(x, y) {
    if (y < pathTop) return false;
    const p = pathAt(y);
    return Math.abs(x - p.cx) < p.half;
  }

  // The tower on the far ridge.
  const towerX = w * 0.71;
  const towerBase = ridge(towerX) + 3;
  const towerH = h * 0.11;
  const towerW = Math.max(3, h * 0.012);
  function inTower(x, y) {
    if (y > towerBase || y < towerBase - towerH - 6) return false;
    const s = (towerBase - y) / towerH; // 0 at base, 1 at crown
    let half = towerW * (1.3 - 0.4 * clamp(s));
    if (s > 0.82 && s < 0.95) half = towerW * 1.45; // the crown's overhang
    if (s >= 0.95) half = s < 1.05 ? towerW * 0.35 : 0.8; // cap and antenna
    return Math.abs(x - towerX) < half;
  }

  // Long clouds, stretched flat the way an etcher draws them.
  const clouds = [
    [0.12, 0.13, 0.16, 0.035],
    [0.52, 0.08, 0.2, 0.03],
    [0.66, 0.2, 0.14, 0.03],
    [0.9, 0.12, 0.13, 0.028],
    [0.38, 0.24, 0.1, 0.022],
  ].map(([u, v, ru, rv]) => [u * w, v * h, ru * w, rv * h * 2.4]);

  function skyTone(x, y, line) {
    const v = y / h;
    let t = 0.11 * (1 - smooth(0.0, 0.38, v));
    for (const [cx, cy, rx, ry] of clouds) {
      const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (q < 1) {
        // Broken into dashes along the line, so a cloud reads as a
        // drift of short cuts rather than a filled shape.
        const dash = fbm(x / 13, line * 1.7, 11) > 0.42 ? 1 : 0.15;
        t += (1 - q) * 0.75 * dash * (0.6 + 0.6 * fbm(x / 60, y / 20, 13));
      }
    }
    return t;
  }

  function ridgeTone(x, y) {
    const depth = (y - ridge(x)) / (h * 0.2);
    const slope = (ridge(x + 3) - ridge(x - 3)) / 6;
    return clamp(
      0.1 + 0.08 * depth + clamp(slope * 1.4, -0.08, 0.22) + (fbm(x / 40, y / 14, 3) - 0.5) * 0.18,
      0,
      0.5
    );
  }

  function landTone(x, y) {
    const below = y - land(x);
    const v = y / h;
    let t = 0.16 + 0.3 * smooth(0.6, 1.05, v);
    // The crest catches a darker line, so the near land stands off the haze.
    t += 0.5 * (1 - smooth(0, 7, below));
    // Light from the upper left: faces turned away from it take ink,
    // near the surface only, fading with depth below the crest line.
    const face = clamp(landSlope(x) * 1.6, -0.18, 0.35);
    t += face * (1 - smooth(0, h * 0.14, below));
    // Mottled grass and a few darker patches.
    t += (fbm(x / 28, y / 10, 7) - 0.5) * 0.3;
    if (fbm(x / 110, y / 40, 9) > 0.6) t += 0.16;
    // A soft shadow cast by the tree, down and to the right.
    const sx = (x - (treeX + canopyR * 1.2)) / (canopyR * 2.2);
    const sy = (y - (treeBase + h * 0.02)) / (h * 0.035);
    if (sx * sx + sy * sy < 1) t += 0.35 * (1 - (sx * sx + sy * sy));
    // The path is bare paper, its edges stippled where the grass meets it.
    if (y >= pathTop) {
      const p = pathAt(y);
      const d = Math.abs(x - p.cx) - p.half;
      if (d < 0) return 0;
      if (d < 4 + p.half * 0.25) t *= 0.45 + 0.55 * hash(Math.round(x), Math.round(y), 21);
    }
    return t;
  }

  function canopyTone(x, y) {
    const nx = (x - treeX) / (canopyR * 2);
    const ny = (y - canopyCy) / (canopyR * 1.6);
    let t = 0.8 + 0.3 * (nx * 0.55 + ny * 0.8);
    // Leaf clumps: each a small lit cap over a shaded underside.
    const c = fbm(x / 11, y / 11, 31);
    t += (c - 0.5) * 0.9 - (fbm(x / 11, (y - 4) / 11, 31) - c) * 1.6;
    return clamp(t, 0.18, 1);
  }

  return {
    w,
    h,
    grain,
    ridge,
    land,
    treeX,
    treeBase,
    canopyBox,
    canopyR,
    canopyCy,
    blobs,
    inCanopy,
    inTrunk,
    inPath,
    pathAt,
    pathTop,
    inTower,
    towerX,
    towerBase,
    towerH,
    towerW,
    skyTone,
    ridgeTone,
    landTone,
    canopyTone,
  };
}

/* ---------- the burin ---------- */

// One family of lines. lineY(k, x) places line k at column x; tone and
// mask are read under it. Each run of inked samples becomes a ribbon
// whose half width is tone x spacing, so tone 1 closes the gap and
// tone 0.05 is a hairline. Everything lands in one path, filled once.
function cutLines(ctx, s, { count, spacing, lineY, tone, mask, x0 = 0, x1 = s.w, step = 2.5 }) {
  ctx.beginPath();
  const maxHalf = spacing * 0.56;
  for (let k = 0; k < count; k += 1) {
    let top = [];
    let bottom = [];
    const flush = () => {
      if (top.length > 1) {
        ctx.moveTo(top[0][0], top[0][1]);
        for (let i = 1; i < top.length; i += 1) ctx.lineTo(top[i][0], top[i][1]);
        for (let i = bottom.length - 1; i >= 0; i -= 1) ctx.lineTo(bottom[i][0], bottom[i][1]);
        ctx.closePath();
      }
      top = [];
      bottom = [];
    };
    for (let x = x0; x <= x1 + step; x += step) {
      const y = lineY(k, x);
      if (y === null || y < -4 || y > s.h + 4 || !mask(x, y)) {
        flush();
        continue;
      }
      const t = tone(x, y, k);
      if (t < 0.045) {
        flush();
        continue;
      }
      const half = Math.max(0.3, clamp(t) * maxHalf);
      top.push([x, y - half]);
      bottom.push([x, y + half]);
    }
    flush();
  }
  ctx.fill();
}

function engrave(ctx, s, seed = 7) {
  const g = s.grain;
  const notFore = (x, y) => !s.inCanopy(x, y) && !s.inTrunk(x, y) && !s.inTower(x, y);

  // Sky: flat lines with the faintest swell.
  const skySpacing = 4.6 * g;
  cutLines(ctx, s, {
    count: Math.ceil((s.h * 0.5) / skySpacing),
    spacing: skySpacing,
    lineY: (k, x) => k * skySpacing + 2 + 0.8 * Math.sin(x / 120 + k),
    tone: (x, y, k) => s.skyTone(x, y, k),
    mask: (x, y) => y < s.ridge(x) - 1.5 && notFore(x, y),
    step: 2,
  });

  // Far ridge: lines that hug its profile.
  const ridgeSpacing = 2.9 * g;
  cutLines(ctx, s, {
    count: Math.ceil((s.h * 0.32) / ridgeSpacing),
    spacing: ridgeSpacing,
    lineY: (k, x) => s.ridge(x) + 1.2 + k * ridgeSpacing,
    tone: (x, y) => s.ridgeTone(x, y),
    mask: (x, y) => y < s.land(x) - 1.2 && notFore(x, y),
  });

  // The land: lines follow the hills near the crest and flatten as
  // they come toward the viewer, spacing widening with perspective.
  const landSpacing = 3.2 * g;
  const flat = s.h * 0.6;
  const offsets = [];
  for (let o = 1.5, k = 0; o < s.h; k += 1) {
    offsets.push(o);
    o += landSpacing * (1 + k * 0.018);
  }
  cutLines(ctx, s, {
    count: offsets.length,
    spacing: landSpacing * 1.15,
    lineY: (k, x) => {
      const off = offsets[k];
      const f = Math.min(1, off / (s.h * 0.26));
      return s.land(x) * (1 - f) + flat * f + off;
    },
    tone: (x, y) => s.landTone(x, y),
    mask: (x, y) => !s.inTrunk(x, y) && !s.inCanopy(x, y),
  });

  // Canopy: slanted hatching, then a second pass across it where the
  // shade is deepest, the way an engraver cross-hatches a dark mass.
  const cb = s.canopyBox;
  const hatch = 2.7 * g;
  const slant = 0.5;
  const span = cb.y1 - cb.y0 + (cb.x1 - cb.x0) * slant;
  cutLines(ctx, s, {
    count: Math.ceil(span / hatch),
    spacing: hatch,
    x0: cb.x0,
    x1: cb.x1,
    step: 1.8,
    lineY: (k, x) => cb.y0 + k * hatch - (x - cb.x0) * slant + 1.2 * Math.sin(x / 9 + k),
    tone: (x, y) => s.canopyTone(x, y),
    mask: (x, y) => s.inCanopy(x, y),
  });
  cutLines(ctx, s, {
    count: Math.ceil(span / (hatch * 1.4)),
    spacing: hatch * 1.4,
    x0: cb.x0,
    x1: cb.x1,
    step: 1.8,
    lineY: (k, x) => cb.y0 - (cb.x1 - cb.x0) * 0.6 + k * hatch * 1.4 + (x - cb.x0) * 0.6,
    tone: (x, y) => clamp((s.canopyTone(x, y) - 0.72) * 2.2),
    mask: (x, y) => s.inCanopy(x, y),
  });

  // Trunk and a few limbs reaching into the crown.
  ctx.beginPath();
  for (let y = s.treeBase; y > s.canopyCy + s.canopyR * 0.2; y -= 1) {
    const cx = s.treeX + Math.sin((s.treeBase - y) / 22) * 2;
    const hw = Math.max(1.2, s.h * (0.014 - 0.007 * clamp((s.treeBase - y) / (s.treeBase - s.canopyCy))));
    ctx.rect(cx - hw, y, hw * 2, 1.2);
  }
  ctx.fill();
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.2, s.h * 0.006);
  ctx.beginPath();
  const limbY = s.canopyCy + s.canopyR * 0.6;
  ctx.moveTo(s.treeX, limbY);
  ctx.quadraticCurveTo(s.treeX - s.canopyR * 0.4, limbY - s.canopyR * 0.3, s.treeX - s.canopyR * 0.9, limbY - s.canopyR * 0.2);
  ctx.moveTo(s.treeX + 1, limbY + 4);
  ctx.quadraticCurveTo(s.treeX + s.canopyR * 0.5, limbY - s.canopyR * 0.2, s.treeX + s.canopyR, limbY - s.canopyR * 0.1);
  ctx.stroke();

  // The tower: a plain silhouette with its window left as paper.
  ctx.beginPath();
  for (let y = s.towerBase; y > s.towerBase - s.towerH - 6; y -= 0.75) {
    for (let x = s.towerX - s.towerW * 1.6; x < s.towerX + s.towerW * 1.6; x += 0.75) {
      if (s.inTower(x, y)) ctx.rect(x, y, 0.8, 0.8);
    }
  }
  ctx.fill();
  const win = s.towerBase - s.towerH * 0.72;
  ctx.clearRect(s.towerX - s.towerW * 0.35, win, s.towerW * 0.7, Math.max(2, s.towerH * 0.09));

  // One walker on the path, on the way up to the tree.
  const wy = s.pathTop + (s.h - s.pathTop) * 0.2;
  const wp = s.pathAt(wy);
  const fh = s.h * 0.065;
  const wx = wp.cx - wp.half * 0.15;
  ctx.beginPath();
  ctx.arc(wx, wy - fh * 0.88, fh * 0.11, 0, Math.PI * 2);
  ctx.moveTo(wx - fh * 0.13, wy - fh * 0.74);
  ctx.lineTo(wx + fh * 0.13, wy - fh * 0.74);
  ctx.lineTo(wx + fh * 0.15, wy - fh * 0.38);
  ctx.lineTo(wx - fh * 0.15, wy - fh * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = Math.max(1.4, fh * 0.1);
  ctx.beginPath();
  ctx.moveTo(wx - fh * 0.05, wy - fh * 0.4);
  ctx.lineTo(wx - fh * 0.14, wy);
  ctx.moveTo(wx + fh * 0.05, wy - fh * 0.4);
  ctx.lineTo(wx + fh * 0.1, wy - fh * 0.02);
  ctx.stroke();
  ctx.lineWidth = Math.max(0.8, fh * 0.03);
  ctx.beginPath();
  ctx.moveTo(wx - fh * 0.14, wy + 1);
  ctx.lineTo(wx + fh * 0.6, wy + 1.5);
  ctx.stroke(); // its shadow, cast long across the path

  // Grass tufts: a fringe across the foreground, smaller ones up the
  // field. Each blade is a tapered curve, leaning with its tuft.
  const rnd = mulberry32(seed);
  function tuft(bx, by, size) {
    const blades = 7 + Math.floor(rnd() * 12);
    const lean = (rnd() - 0.5) * 0.9;
    for (let i = 0; i < blades; i += 1) {
      const a = lean + (rnd() - 0.5) * 1.5;
      const len = size * (0.45 + rnd() * 0.7);
      const ox = bx + (rnd() - 0.5) * size * 0.6;
      const tipX = ox + Math.sin(a) * len;
      const tipY = by - Math.cos(a) * len;
      const midX = ox + Math.sin(a * 0.4) * len * 0.55;
      const midY = by - Math.cos(a * 0.4) * len * 0.55;
      const wid = Math.max(0.55, size * 0.028);
      ctx.beginPath();
      ctx.moveTo(ox - wid, by);
      ctx.quadraticCurveTo(midX - wid * 0.6, midY, tipX, tipY);
      ctx.quadraticCurveTo(midX + wid * 0.6, midY, ox + wid, by);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tufts = Math.round(s.w / 9);
  for (let i = 0; i < tufts; i += 1) {
    const x = rnd() * s.w;
    const v = 0.7 + Math.pow(rnd(), 0.6) * 0.34;
    const y = s.h * v;
    if (s.inPath(x, y) || s.inPath(x, y - 6)) continue;
    if (y < s.land(x) + 6) continue;
    const near = smooth(0.7, 1.04, v);
    tuft(x, y, 6 + near * s.h * 0.11 * (0.6 + rnd() * 0.6));
  }
}

/* ---------- rays ---------- */

// A fan of fine broken rays out of a vanishing point on the horizon,
// clipped to the sky. Drawn on their own canvas under the plate, so a
// step of the vanishing point redraws only the rays.
function drawRays(ctx, s, vx) {
  const vy = s.ridge(vx) + s.h * 0.05;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(s.w, 0);
  for (let x = s.w; x >= 0; x -= 4) ctx.lineTo(x, s.ridge(x) - 2);
  ctx.closePath();
  ctx.clip();
  const n = 150;
  const reach = Math.hypot(s.w, s.h);
  for (let i = 0; i < n; i += 1) {
    const a = Math.PI + (Math.PI * (i + 0.5)) / n;
    const r0 = s.h * 0.06 + hash(i, 3, 5) * s.h * 0.2;
    ctx.lineWidth = 0.5 + hash(i, 9, 5) * 0.9;
    ctx.beginPath();
    let r = r0;
    let seg = 0;
    while (r < reach) {
      const len = 6 + hash(i, seg, 8) * 40;
      const gap = 3 + hash(i, seg, 9) * 18 * (r / reach + 0.2);
      ctx.moveTo(vx + Math.cos(a) * r, vy + Math.sin(a) * r);
      ctx.lineTo(vx + Math.cos(a) * (r + len), vy + Math.sin(a) * (r + len));
      r += len + gap;
      seg += 1;
    }
    ctx.stroke();
  }
  ctx.restore();
  // The crown and canopy stand in front of the rays.
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  for (const [cx, cy, r] of s.blobs) {
    ctx.moveTo(cx + r * 1.15, cy);
    ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

/* ---------- wiring ---------- */

const STEP_MS = 75;
const REVEAL_STEPS = 12;
const bootT0 = performance.now();

// The boot log waits on a "meadow" scene task; the engraving stands in
// for the meadow on this page, so it reports under that name once its
// plate is first cut.
let resolveScene;
announceBootTask(
  "meadow",
  new Promise((resolve) => {
    resolveScene = resolve;
  })
);
if (!document.querySelector("[data-engraving]")) resolveScene({ ms: 0 });

for (const figure of document.querySelectorAll("[data-engraving]")) {
  const plate = figure.querySelector("[data-engraving-canvas]");
  if (!plate) continue;
  const withRays = figure.hasAttribute("data-engraving-rays");
  let raysCanvas = null;
  if (withRays) {
    raysCanvas = document.createElement("canvas");
    raysCanvas.className = "engraving__rays";
    raysCanvas.setAttribute("aria-hidden", "true");
    figure.insertBefore(raysCanvas, plate);
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const buffer = document.createElement("canvas");
  let scene = null;
  let revealed = reduced.matches ? REVEAL_STEPS : 0;
  let started = false;
  let vx = null;
  let dpr = 1;

  function present() {
    const ctx = plate.getContext("2d");
    ctx.clearRect(0, 0, plate.width, plate.height);
    const cut = Math.round((plate.width * revealed) / REVEAL_STEPS);
    if (cut > 0) ctx.drawImage(buffer, 0, 0, cut, plate.height, 0, 0, cut, plate.height);
  }

  function paintRays() {
    if (!raysCanvas || !scene) return;
    const ctx = raysCanvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, raysCanvas.width, raysCanvas.height);
    if (revealed < REVEAL_STEPS) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = getComputedStyle(figure).color;
    ctx.globalAlpha = 0.55;
    drawRays(ctx, scene, vx ?? scene.w * 0.5);
  }

  function render() {
    const w = plate.clientWidth;
    const h = plate.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [plate, buffer, raysCanvas]) {
      if (!c) continue;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    scene = buildScene(w, h);
    const ctx = buffer.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = getComputedStyle(figure).color;
    ctx.strokeStyle = ctx.fillStyle;
    engrave(ctx, scene);
    resolveScene({ ms: performance.now() - bootT0 });
    present();
    paintRays();
  }

  let lastWidth = 0;
  new ResizeObserver(() => {
    if (plate.clientWidth === lastWidth) return;
    lastWidth = plate.clientWidth;
    render();
  }).observe(plate);

  // Re-ink when the theme moves: the ink is the figure's resolved
  // colour, which follows [data-theme] and the OS preference.
  new MutationObserver(() => requestAnimationFrame(render)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", render);

  function reveal() {
    if (started) return;
    started = true;
    if (reduced.matches) return;
    const timer = setInterval(() => {
      revealed += 1;
      present();
      if (revealed >= REVEAL_STEPS) {
        clearInterval(timer);
        paintRays();
      }
    }, STEP_MS);
  }

  new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) reveal();
    },
    { threshold: 0.25 }
  ).observe(figure);

  // The rays' vanishing point steps toward the pointer: on the site's
  // tick, never a glide, and only in whole 24px columns.
  if (withRays && !reduced.matches) {
    let target = null;
    let ticking = false;
    window.addEventListener(
      "pointermove",
      (e) => {
        const box = figure.getBoundingClientRect();
        if (e.clientY < box.top - window.innerHeight * 0.5) return;
        target = clamp(e.clientX - box.left, 0, box.width);
        if (ticking) return;
        ticking = true;
        setTimeout(() => {
          ticking = false;
          const next = Math.round(target / 24) * 24;
          if (next !== vx) {
            vx = next;
            paintRays();
          }
        }, STEP_MS);
      },
      { passive: true }
    );
  }
}
