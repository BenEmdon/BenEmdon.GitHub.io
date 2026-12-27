/*
  The Long Road to Dawnspire: finer dots.

  The game counts in its own small units, sixteen to a square of the map.
  The new drawings have twenty-four dots to a square, and in a fight about
  two dots to a unit. dense(ctx, D) gives a canvas a pen that takes the
  game's units and puts everything down on whole dots of the picture: a box
  is snapped to them, and a new drawing goes down dot for dot, never
  stretched. Nothing is ever drawn between two dots.

    canvas.width = Math.ceil(w * D); const ctx = dense(canvas.getContext("2d"), D);

  A canvas or picture with .dots = true is made of the picture's own dots.
*/

export const MAP = 1.5; // dots to a unit on the map: 24 to a square

const R = Math.round;
export function dense(ctx, D) {
  if (ctx.D) { ctx.D = D; ctx.home(); return ctx; }
  const own = {};
  for (const k of ["save", "restore", "setTransform", "translate", "scale", "fillRect", "clearRect", "drawImage", "rect", "moveTo", "lineTo", "arc", "ellipse", "beginPath", "clip", "fillText"]) own[k] = ctx[k].bind(ctx);
  let [a, d, e, f] = [D, D, 0, 0]; // across, down, and where nought is
  const kept = [];
  // While something's watching, everything that's put down says where it went, in dots of the picture.
  let watch = null, m = [1, 1, 0, 0]; const ms = [], { fillRect, drawImage, setTransform, save, restore } = own, tell = (x, y, w, h) => { const l = m[2] + x * m[0], t = m[3] + y * m[1]; watch(Math.min(l, l + w * m[0]), Math.min(t, t + h * m[1]), Math.max(l, l + w * m[0]), Math.max(t, t + h * m[1])); };
  own.fillRect = (x, y, w, h) => { if (watch) tell(x, y, w, h); fillRect(x, y, w, h); };
  own.drawImage = (im, x, y, w, h, i, j, k, l) => { if (l !== undefined) { if (watch) tell(i, j, k, l); drawImage(im, x, y, w, h, i, j, k, l); } else if (h !== undefined) { if (watch) tell(x, y, w, h); drawImage(im, x, y, w, h); } else { if (watch) tell(x, y, im.width, im.height); drawImage(im, x, y); } };
  own.setTransform = (x, b, c, y, i, j) => { m = [x, y, i, j]; setTransform(x, b, c, y, i, j); };
  own.save = () => { ms.push(m); save(); };
  own.restore = () => { if (ms.length) m = ms.pop(); restore(); };
  ctx.watch = (f) => { watch = f; };
  ctx.quietly = (f) => { const w = watch; watch = null; f(); watch = w; };
  ctx.D = D;
  ctx.own = own;
  ctx.imageSmoothingEnabled = false;
  ctx.home = () => { [a, d, e, f] = [ctx.D, ctx.D, 0, 0]; kept.length = 0; ms.length = 0; own.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; };
  ctx.save = () => { kept.push([a, d, e, f]); own.save(); };
  ctx.restore = () => { if (kept.length) [a, d, e, f] = kept.pop(); own.restore(); };
  ctx.setTransform = (x = 1, _b, _c, y = 1, i = 0, j = 0) => { [a, d, e, f] = [x * ctx.D, y * ctx.D, R(i * ctx.D), R(j * ctx.D)]; };
  ctx.translate = (x, y) => { e = R(e + x * a); f = R(f + y * d); };
  ctx.scale = (x, y) => { a *= x; d *= y; };
  const box = (x, y, w, h) => {
    let [l, r, t, b] = [R(e + x * a), R(e + (x + w) * a), R(f + y * d), R(f + (y + h) * d)];
    if (r < l) [l, r] = [r, l]; if (b < t) [t, b] = [b, t];
    if (r === l && w) r += 1; if (b === t && h) b += 1; // nothing's ever too thin to see
    return [l, t, r - l, b - t];
  };
  ctx.box = box;
  ctx.fillRect = (x, y, w, h) => { const q = box(x, y, w, h); own.fillRect(q[0], q[1], q[2], q[3]); };
  ctx.clearRect = (x, y, w, h) => { const q = box(x, y, w, h); own.clearRect(q[0], q[1], q[2], q[3]); };
  ctx.rect = (x, y, w, h) => { const q = box(x, y, w, h); own.rect(q[0], q[1], q[2], q[3]); };
  ctx.moveTo = (x, y) => own.moveTo(R(e + x * a), R(f + y * d));
  ctx.lineTo = (x, y) => own.lineTo(R(e + x * a), R(f + y * d));
  ctx.arc = (x, y, r, ...o) => own.arc(e + x * a, f + y * d, r * Math.abs(a), ...o);
  // Where a spot is, in whole dots.
  ctx.at = (x, y) => [R(e + x * a), R(f + y * d)];
  // One of the new drawings, dot for dot: (sx, sy, sw, sh) of im, its corner ox, oy dots from the spot x, y.
  ctx.stamp = (im, sx, sy, sw, sh, x, y, ox = 0, oy = 0, flip = false) => {
    const X = R(e + x * a), Y = R(f + y * d), far = Math.max(Math.abs(ox), Math.abs(ox + sw)), W = ctx.canvas.width, H = ctx.canvas.height;
    if (Y + oy >= H || Y + oy + sh <= 0 || X - far >= W || X + far <= 0) return; // out of the picture
    if (flip !== a < 0) { own.setTransform(-1, 0, 0, 1, X, 0); own.drawImage(im, sx, sy, sw, sh, ox, Y + oy, sw, sh); own.setTransform(1, 0, 0, 1, 0, 0); return; }
    if (im.bits && sw === im.width && sh === im.height) { for (const [i, j, w, h] of im.bits) { const l = X + ox + i, t = Y + oy + j; if (l < W && t < H && l + w > 0 && t + h > 0) own.drawImage(im, i, j, w, h, l, t, w, h); } return; }
    own.drawImage(im, sx, sy, sw, sh, X + ox, Y + oy, sw, sh);
  };
  // The same, but only what falls inside a box of whole dots: [left, top, right, bottom].
  ctx.stampIn = (im, sx, sy, sw, sh, x, y, ox, oy, flip, [l, t, r, b]) => {
    const X = R(e + x * a), top = R(f + y * d) + oy, left = flip ? X - ox - sw : X + ox, u = Math.max(l, left), v = Math.max(t, top), w = Math.min(r, left + sw) - u, h = Math.min(b, top + sh) - v;
    if (w <= 0 || h <= 0) return;
    if (flip) { own.setTransform(-1, 0, 0, 1, u + w, 0); own.drawImage(im, sx + left + sw - u - w, sy + v - top, w, h, 0, v, w, h); own.setTransform(1, 0, 0, 1, 0, 0); } else own.drawImage(im, sx + u - left, sy + v - top, w, h, u, v, w, h);
  };
  ctx.drawImage = (im, ...q) => {
    let [sx, sy, sw, sh, x, y, w, h] = q.length >= 8 ? q : [0, 0, im.width, im.height, q[0], q[1], q[2], q[3]];
    if (im.dots) { ctx.stamp(im, sx, sy, sw, sh, x, y); return; }
    if (w === undefined) [w, h] = [sw, sh];
    const g = box(x, y, w, h);
    if (a < 0 || d < 0) { own.save(); own.setTransform(a < 0 ? -1 : 1, 0, 0, d < 0 ? -1 : 1, a < 0 ? g[0] + g[2] : g[0], d < 0 ? g[1] + g[3] : g[1]); own.drawImage(im, sx, sy, sw, sh, 0, 0, g[2], g[3]); own.restore(); } else own.drawImage(im, sx, sy, sw, sh, g[0], g[1], g[2], g[3]);
  };
  ctx.home();
  return ctx;
}
// Where the dots are in a big thin sheet, as a few boxes, so nobody carries the empty part about. d: its dots, 32 bits each.
export function boxes(d, w, h, n = 48) {
  const out = [], open = new Map(); let full = 0;
  for (let y = 0; y < h; y += n) {
    const b = Math.min(n, h - y), now = [];
    for (let x = 0, from = -1; x < w + n; x += n) {
      let any = false; if (x < w) for (let j = y; j < y + b && !any; j += 1) for (let i = j * w + x, e = j * w + Math.min(w, x + n); i < e; i += 1) if (d[i] >>> 24) { any = true; break; }
      if (any && from < 0) from = x; if (!any && from >= 0) { now.push([from, Math.min(w, x) - from]); from = -1; }
    }
    const was = new Map(open); open.clear();
    for (const [x, q] of now) { full += q * b; const key = `${x},${q}`, up = was.get(key); if (up) { up[3] += b; open.set(key, up); } else { const o = [x, y, q, b]; out.push(o); open.set(key, o); } }
  }
  return full < w * h * 0.45 ? out : null;
}
// A canvas to keep something in, counted in units and made of dots.
export function sheetOf(w, h, D = MAP) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * D); c.height = Math.ceil(h * D); c.dots = true;
  return [c, dense(c.getContext("2d"), D)];
}
