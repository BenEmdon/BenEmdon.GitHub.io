"""Keepsakes: his from 65, 66 and 61 in their own dots, with one dark line round each in its own colour. The rest are ours (draw.mjs), drawn to sit beside them."""
import numpy as np
from scipy import ndimage as nd
from lift import sheet, lab, redot, figures, trim, few
from cards import phase, twice, lum, whole, SHEET, dotted
def rim(o, force=False):
    """One dark line round it, unless it's got one."""
    o = np.pad(o, ((1, 1), (1, 1), (0, 0))); on = o[..., 3] > 0; edge = on & ~nd.binary_erosion(on); L = lum(o[..., :3])
    if not force and (L[edge] < 62).mean() > .72: return trim(o)
    out = o.copy(); H, W = on.shape
    for y in range(H):
        for x in range(W):
            if on[y, x]: continue
            near = [o[Y, X, :3].astype(float) for Y, X in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)) if 0 <= Y < H and 0 <= X < W and on[Y, X] and L[Y, X] >= (0 if force else 50)]
            if near: c = np.mean(near, 0); m = c.mean(); c = (m + (c - m) * 1.25) * .27 + np.array([4, 2, 12]); out[y, x] = [*np.clip(c, 0, 255).astype(int), 255]
    return trim(out)
def smaller(o, f):
    """A few dots fewer each way: every new dot takes the colour most of its square has."""
    h, w = o.shape[:2]; H, W = int(round(h * f)), int(round(w * f)); N = 6; u = (np.arange(N) + .5) / N; ys = np.clip(((np.arange(H)[:, None] + u) / f).astype(int), 0, h - 1); xs = np.clip(((np.arange(W)[:, None] + u) / f).astype(int), 0, w - 1); out = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            q = o[np.ix_(ys[y], xs[x])].reshape(-1, 4); on = q[:, 3] > 0
            if on.mean() < .5: continue
            v, n = np.unique(q[on], axis=0, return_counts=True); out[y, x] = v[n.argmax()]
    return out
def his_keeps():
    out = {}
    for n, s, names in (('65', 16.0, 'mug thimble copper coin lens slippers shell matchbox cube thread thistle candle'), ('66', 9.7, 'spoon treats wing cork trapmap halo jester crown rose candles drum ledger')):
        a = sheet(n); (sx, ox), (sy, oy) = phase(a[60:1500, 40:1560], s, 1), phase(a[60:1500, 40:1560], s, 0)
        for k, b in zip(names.split(), figures(n)):
            o = redot(n, b, own=((sx, ox + 40, 1), (sy, oy + 60, 1)), pad=1, k=30)
            if n == '65': i_ = nd.distance_transform_edt(o[..., 3] == 0, return_distances=False, return_indices=True); p = twice(o[..., :3][i_[0], i_[1]]); m = np.dstack([o[..., 3]] * 3); m = twice(m)[..., 0]; o = smaller(np.dstack([p, np.where(m > 0, 255, 0).astype(np.uint8)]), .68)
            out[k] = rim(o)
    # on their dark cards: what isn't the ground is the thing
    for k, i, thr, cut in (('pilot', 0, 50, None), ('skeleton', 1, 52, None), ('glassheart', 2, 58, None), ('hourglass', 3, 50, None), ('hat', 4, 0, 'hat'), ('handmirror', 5, 0, 'mirror')):
        a = whole('61', i)[1:-1, 1:-1]; L = lum(a); h, w = L.shape
        if thr: m = L > thr
        else:
            m = np.zeros((h, w), bool); g = np.median(a[:3].reshape(-1, 3), 0); m = np.sqrt(((lab(a) - lab(g)) ** 2).sum(-1)) > (.7 if cut == 'hat' else 14)
        if k == 'hat': m[:2] = m[32:] = False
        if k == 'pilot': m[:, 13:] = False; m[31:] = False
        l, c = nd.label(m, np.ones((3, 3))); z = nd.sum(m, l, range(c + 1)); m = np.isin(l, [q for q in range(1, c + 1) if z[q] > (6 if k == 'hourglass' else 14)]); m = nd.binary_fill_holes(m)
        out[k] = rim(np.dstack([a, np.where(m, 255, 0).astype(np.uint8)]), True)
    return out
def pack():
    """Everything small: keepsakes (and the bags), what's on the table, and the marks. Written with the cards' own palette rule."""
    import os
    from cards import drawn, few_colours, twice
    from lift import Pack, OUT
    from icons import marks, OURS
    z = Pack('n-icons'); H_ = his_keeps(); D = drawn([k for k in OURS if k not in H_], 60, 60, .42)
    put = lambda key, o: z.add(key, [o], 0, 0, 's')
    for k in OURS: put('pic/keep-' + k, H_[k] if k in H_ else trim(D[k]))
    a = twice(dotted('63', (2 * 224, 2 * 62, 2 * 364, 2 * 330), 16.0))[14:66]; m = lum(a) > 34; l, c = nd.label(m, np.ones((3, 3))); m = nd.binary_fill_holes(l == int(np.argmax(nd.sum(m, l, range(c + 1))))); put('pic/keep-ally-hedgehog', rim(np.dstack([a, np.where(m, 255, 0).astype(np.uint8)]), True))
    for k, o in marks(H_).items(): put(k, o)
    z.write(509); few_colours(OUT + 'n-icons.png'); print(os.path.getsize(OUT + 'n-icons.png') // 1024, 'KB')
if __name__ == '__main__':
    import sys
    if 'show' not in sys.argv: pack(); sys.exit()
    from lift import show
    K = his_keeps(); print({k: v.shape[:2] for k, v in K.items()}); show(list(K.values()), '/tmp/cards_k.png', 5, (230, 214, 180), 8)
