"""The artist's shoulders stop in mid-air on some sheets: here they go on down to the edge of the picture, in the same cloth, with the same folds."""
from truelift import *
from PIL import ImageDraw
def main(o, extra=0):
    l, n = nd.label(o[..., 3] > 0, np.ones((3, 3))); z = nd.sum(o[..., 3] > 0, l, range(n + 1)); o = o.copy(); o[z[l] < (extra or z.max())] = 0; return o
def grow(o, pts, y0, peel=2, lean=.3, shade=.10):
    """pts: the outline of the finished shoulders. Everything inside it below row y0 that isn't drawn yet is drawn on from the cloth above it, leaning a little; the old lower edge goes."""
    i = Image.new('1', (W, H)); ImageDraw.Draw(i).polygon([tuple(p) for p in pts], fill=1); A = np.array(i); m = o[..., 3] > 0; L = lab(o[..., :3])[..., 0]
    deep = nd.binary_erosion(np.pad(m, ((0, 0), (0, 0))), np.ones((3, 3)), iterations=peel, border_value=0); src = deep & (Y < H); keep = m & (deep | (Y < y0)); new = (A | (m & (Y >= y0))) & ~keep & (Y >= y0 - 6) & ~(m & (Y < y0)); q = o.copy(); ys, xs = np.where(new)
    if not src.any(): return o
    # nearest cloth, counting sideways as three times as far as up
    k = 3; big = np.repeat(src, k, 1); d, (iy, ix) = nd.distance_transform_edt(~big, return_indices=True); iy, ix = iy[:, 1::k], ix[:, 1::k] // k
    for y, x in zip(ys, xs):
        sx = min(max(int(round(x - lean * max(0, y - y0) * np.clip((x - 47) / 22, -1, 1))), 0), W - 1); a, b = iy[y, sx], ix[y, sx]; q[y, x] = o[a, b]; q[y, x, 3] = 255
    f = np.clip((Y - y0) / max(1, H - y0), 0, 1); g = np.where(new, 1 - shade * f, 1.); q[..., :3] = np.round(q[..., :3] * g[..., None]); M = q[..., 3] > 0; e = M & ~nd.binary_erosion(np.pad(M, ((0, 1), (0, 0)), mode='edge'), border_value=0)[:-1] & A & (Y >= y0 - 1); e &= nd.binary_dilation(new); q[..., :3][e] = np.round(q[..., :3][e] * .42); return snap(q, o)
def snap(q, o):
    """Back on the drawing's own colours."""
    u = np.unique(o[o[..., 3] > 0][:, :3], axis=0); LU = lab(u); m = q[..., 3] > 0; v, inv = np.unique(q[m][:, :3], axis=0, return_inverse=True); n = u[((lab(v)[:, None] - LU[None]) ** 2).sum(-1).argmin(1)]; r = q[m]; r[:, :3] = n[inv.ravel()]; q[m] = r; return q
def fold(o, pts, w=1.6, by=.72, only=None):
    """A crease: the cloth under the line one tone darker, and lighter beside it."""
    from portrait import curve
    c = curve(pts, 24); d = np.sqrt((X[..., None] - c[:, 0]) ** 2 + (Y[..., None] - c[:, 1]) ** 2); i = d.argmin(-1); r = np.interp(i / len(c), [0, .5, 1], [.6, w, .5]); a = (d.min(-1) <= r) & (o[..., 3] > 0); b = np.roll(a, -1, 1) & ~a & (o[..., 3] > 0); q = o.copy(); q[..., :3][a] = np.round(q[..., :3][a] * by); q[..., :3][b] = np.round(np.minimum(q[..., :3][b] * 1.1, 255)); return snap(q, o)
SHOULDERS = {'hero-him': ([(17, 90), (16, 82), (19, 76), (25, 71), (74, 71), (79, 75), (82, 82), (82, 90)], 82),
  'baker': ([(13, 90), (15, 83), (19, 76), (62, 74), (69, 81), (72, 90)], 80), 'innkeeper': ([(10, 90), (13, 84), (20, 80), (66, 78), (72, 83), (75, 90)], 85), 'lampsister': ([(4, 90), (5, 80), (70, 78), (74, 80), (75, 90)], 84),
  'smith': ([(11, 90), (12, 78), (15, 70), (22, 66), (68, 68), (73, 74), (77, 84), (77, 90)], 74), 'osk': ([(13, 90), (13, 82), (17, 73), (22, 70), (62, 70), (68, 76), (72, 84), (73, 90)], 76),
  'old-knight': ([(11, 90), (9, 82), (8, 75), (14, 68), (62, 70), (67, 76), (69, 84), (69, 90)], 80), 'peddler': ([(12, 90), (12, 80), (15, 72), (20, 70), (60, 68), (65, 72), (70, 80), (72, 90)], 76),
  'wizard': ([(5, 90), (8, 80), (76, 78), (81, 86), (83, 90)], 80), 'guard-sword': ([(18, 90), (15, 80), (15, 71), (88, 67), (93, 71), (91, 82), (88, 90)], 80), 'guard-halberd': ([(22, 90), (23, 80), (25, 72), (86, 68), (91, 72), (90, 82), (88, 90)], 77),
  'guard-torch': ([(24, 90), (28, 82), (33, 76), (90, 74), (95, 80), (97, 90)], 80)}
def lace(o, x, y, n, c, hi, w=5):
    """Criss-cross lacing down the front."""
    for j in range(n):
        for i in range(w): a = y + j * w + i; [dots(o, (c, x + q, a, 1, 1)) for q in ((i, w - 1 - i) if a < H else ())]
        if y + j * w < H: dots(o, (hi, x, y + j * w, 1, 1), (hi, x + w - 1, y + j * w, 1, 1))
    return o
def before(k, o):
    if k == 'innkeeper':                                                # boots of the figure above her on the sheet
        o[:17, :16] = 0; o[:13, :21] = 0; o[:18, 50:] = np.where((lab(o[:18, 50:, :3])[..., 1] + lab(o[:18, 50:, :3])[..., 2] < 0)[..., None], 0, o[:18, 50:])
    if k == 'peddler': o[64:, 63:] = 0
    if k == 'osk': o[84:, 57:] = 0
    if k in ('hero-her', 'dizzy'): q = o[:22, 52:72]; q[lab(q[..., :3])[..., 0] < 40] = 0
    return main(o)
def mend(o, x0, x1, y0):
    """Marks left inside a sleeve where the old lower edge was go back to cloth."""
    L = lab(o[..., :3])[..., 0]; m = (o[..., 3] > 0) & (L < 62) & (X >= x0) & (X <= x1) & (Y >= y0); l, n = nd.label(m, np.ones((3, 3))); solid = nd.binary_erosion(np.pad(o[..., 3] > 0, ((0, 1), (0, 0)), mode='edge'), np.ones((3, 3)))[:H]
    for i in range(1, n + 1):
        t = l == i
        if t.sum() < 24 and solid[t].all():
            ring = nd.binary_dilation(t, np.ones((3, 3)), 2) & ~m & (o[..., 3] > 0); c = o[..., :3][ring]; o[..., :3][t] = c[np.argsort(lab(c)[:, 0])[len(c) // 2]]
    return o
def after(k, o):
    if k == 'innkeeper':
        m = (o[..., 3] > 0) & (X >= 63) & (Y >= 78); L = lab(o[..., :3]); far = m & ((L[..., 0] < 74) | (np.abs(hue(L)) > 1e3)) & nd.binary_erosion(np.pad(o[..., 3] > 0, ((0, 1), (0, 0)), mode='edge'), np.ones((3, 3)))[:H]; edge = far & (X > 63)
        t = np.clip((X - 62) / 18 + (Y - 78) / 40, 0, .999); r = ['fcecc4', 'f4dca8', 'e8c88c', 'd4ac70']; c = np.array([hexc(v)[:3] for v in r])[(t * 4).astype(int)]; o[..., :3][edge] = c[edge]
    if k == 'baker':
        import portrait as p
        m = p.area([(41, 79), (49, 80), (58, 79), (61, 99), (38, 99)], False); p.blob(o, m, 'b8885c dcb88c f4dcb4 fff0d4 fff6e4', .72, line='8a4c24'); lace(o, 46, 80, 2, '6a3414', 'c88040', 6)
    if k == 'innkeeper':
        import portrait as p
        m = p.area([(37, 88), (47, 86), (57, 86), (64, 88), (66, 99), (36, 99)], False); p.blob(o, m, '182c1c 2c4c20 48702c 6c9438 98b84c', .5); lace(o, 49, 88, 1, 'e8d098', 'fff4d8', 4)
    return o
def shoulders(k, o):
    o = before(k, o.copy())
    if k in SHOULDERS: o = grow(o, *SHOULDERS[k])
    if k == 'lampsister': L = lab(o[..., :3]); m = (o[..., 3] > 0) & (Y > 60) & (X < 24) & (hue(L) % 360 > 285) & (hue(L) % 360 < 350) & (np.hypot(L[..., 1], L[..., 2]) > 9); o[..., :3][m] = hexc('8c86a4')[:3]
    return after(k, o)
