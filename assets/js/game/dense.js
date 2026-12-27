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
  ctx.D = D;
  ctx.own = own;
  ctx.imageSmoothingEnabled = false;
  ctx.home = () => { [a, d, e, f] = [ctx.D, ctx.D, 0, 0]; kept.length = 0; own.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; };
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
    const X = R(e + x * a), Y = R(f + y * d), far = Math.max(Math.abs(ox), Math.abs(ox + sw));
    if (Y + oy >= ctx.canvas.height || Y + oy + sh <= 0 || X - far >= ctx.canvas.width || X + far <= 0) return; // out of the picture
    if (flip !== a < 0) { own.save(); own.setTransform(-1, 0, 0, 1, X, 0); own.drawImage(im, sx, sy, sw, sh, ox, Y + oy, sw, sh); own.restore(); } else own.drawImage(im, sx, sy, sw, sh, X + ox, Y + oy, sw, sh);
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
// A canvas to keep something in, counted in units and made of dots.
export function sheetOf(w, h, D = MAP) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * D); c.height = Math.ceil(h * D); c.dots = true;
  return [c, dense(c.getContext("2d"), D)];
}
