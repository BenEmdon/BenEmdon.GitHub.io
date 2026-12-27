"""The bosses close up, for when they talk before a fight: the true-size figure from the fight (n-bosses, as packed), cut to 100 by 90 round the face and turned to the words on the right. The Captain is drawn on his own men's close-up.
   python3 lairs.py look | write.   The wizard has a close-up of his own (busts.py), the princess says hers before she changes, and the wardens' figures fit as they are."""
import sys, json
import numpy as np
from scipy import ndimage as nd
from PIL import Image
from lift import hexc, Pack, OUT, show
from move import BAYER
from locks import lock
W, H = 100, 90
def sheet_of(f): return json.load(open(OUT + f + '.json'))
def frame(d, i, im): x, y, w, h, ox, oy = d['q'][i][:6]; o = np.zeros((d['h'], d['w'], 4), np.uint8); o[oy:oy + h, ox:ox + w] = im[y:y + h, x:x + w]; return o
def figure(f, k): d = sheet_of(f)[k]; im = np.array(Image.open(OUT + d['s'] + '.png').convert('RGBA')); return [frame(d, i, im) for i in range(len(d['q']))], d
def gap(o, x0, x1, y, n, low=99, ink='17131c', bow=0):
    """A mouth opening n dots along row y (bowed): what's under it goes down as far as `low`, and the gap narrows to its corners."""
    q = o.copy(); c = (x0 + x1 - 1) / 2; hw = (x1 - x0) / 2
    for x in range(x0, x1):
        u = (x - c) / hw; k = int(round(n * np.sqrt(max(0, 1 - u * u)))); Y = int(round(y + bow * u * u)); b = min(H - 1, low)
        if k and o[Y, x, 3]: q[Y + 1 + k:b + 1, x] = o[Y + 1:b + 1 - k, x]; q[Y + 1:Y + 1 + k, x] = hexc(ink)
    return q
def sides(o):
    """What runs on past the side of the picture thins out in dots, so it isn't sliced."""
    q = o.copy(); b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16
    for g in range(W):
        e = min(g, W - 1 - g)
        if e < 7: q[:, g][b[:, g] > (e + .5) / 7.5] = 0
    return q
def seams(o):
    """No see-through slit where two parts of him turn on one another."""
    on = o[..., 3] > 0; shut = nd.binary_closing(np.pad(on, 4), np.ones((4, 1)))[4:-4, 4:-4] & ~on; i = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); q = o.copy(); lb, n = nd.label(shut, np.ones((3, 3)))
    for j in range(1, n + 1):
        m = lb == j; xs = np.where(m.any(0))[0]
        if len(xs) > 5: q[m] = o[i[0], i[1]][m]
    return q
SPOT = {'landlord': (-6, 60), 'undertow': (62, 14), 'mill': (42, 90), 'asker': (37, 4), 'bookwyrm': (22, -7), 'cellarmother': (26, 40), 'tangle': (37, 23), 'pond-man': (47, 1), 'strawking': (-3, -2), 'twokings': (-12, -2), 'umber': (20, -4)}
def cuts(k):
    F, d = figure('n-bosses', 'wee/' + k); on = F[0][..., 3] > 0; X, Y = np.where(on.any(0))[0][0] + SPOT[k][0], np.where(on.any(1))[0][0] + SPOT[k][1]
    return [np.pad(f, ((40, 130), (40, 140), (0, 0)))[Y + 40:Y + 40 + H, X + 40:X + 40 + W][:, ::-1].copy() for f in F], d['acts']
def still(a, b, box, r=14):
    """b moved so that what's in the box (x0, y0, x1, y1) lies where it does in a: only the mouth has moved."""
    x0, y0, x1, y1 = box; P = np.pad(b, ((r, r), (r, r), (0, 0))).astype(int); A = a[y0:y1, x0:x1].astype(int); _, dy, dx = min((np.abs(P[y0 + r + j:y1 + r + j, x0 + r + i:x1 + r + i] - A).sum(), j, i) for j in range(-r, r + 1) for i in range(-r, r + 1))
    return P[r + dy:r + dy + H, r + dx:r + dx + W].astype(np.uint8), (dx, dy)
def captain():
    """On the close-up of the ones he shouts at: his beard, his white coat."""
    F, d = figure('n-busts', 'bust/guard-sword'); A = d['acts']; out = {}; BE = '656674 84868f a5a6a6 c7c5bb e4e0d2 f6ecd0'; WH = [hexc(c) for c in '34343e 656674 84868f a5a6a6 c7c5bb e4e0d2'.split()]
    def one(o, open_=0, sw=0):
        o = o.copy(); Y, X = np.mgrid[0:H, 0:W]; L = o[..., :3].astype(float) @ [.3, .59, .11]; r, g, b = (o[..., i].astype(int) for i in range(3)); coat = (Y > 73) & (g >= r) & (o[..., 3] > 0) & (np.abs(X - CX) < 21) & (b < g + 14)
        if coat.any(): lo, hi = np.percentile(L[coat], (6, 92)); t = np.clip((L - lo) / (hi - lo + 1e-6) * 6, 0, 5).astype(int); o[coat] = np.array(WH, np.uint8)[t][coat]
        if open_: o[CY - 2:CY + open_, CX - 4:CX + 5] = hexc('17131c')
        n = open_
        for i, (k, v) in enumerate(((-4, .36), (4, .3), (-3, .46), (3, .4), (-2, .56), (2, .48), (-1, .64), (1, .56), (0, .68))): lock(o, [(CX + k * 3, CY + n + abs(k) * -.8), (CX + k * 3.9 + sw * .4, CY + 11 + n), (CX + k * 1.7 + sw, CY + n + 27 - abs(k) * 2.6)], 3.8, BE, v=v, seed=i, split=2, line='4b4a58')
        for k, v in ((-1, .82), (1, .72)): lock(o, [(CX + k * .8, CY - 1.4), (CX + k * 6, CY - 2.6), (CX + k * 11, CY + 1), (CX + k * 13.5, CY + 7.4), (CX + k * 16, CY + 8)], 3.3, BE, v=v, seed=9 + k, split=1, line='4b4a58')
        return o
    def shut(o): o = o.copy(); Y, X = np.mgrid[0:H, 0:W]; m = (Y > 40) & (Y < 56) & (np.abs(X - CX) < 13) & (o[..., :3].min(-1) > 90); m = nd.binary_dilation(m, iterations=2) & (np.abs(X - CX) < 14) & (Y > 44); o[m] = o[58, CX]; return o
    i = A['idle'][0]; return dict(idle=[one(F[i]), one(F[i + 1], sw=.8)], talk=[one(F[i], 3), one(F[i], 0, .5)], blink=[one(shut(F[i]))])
CX, CY = 48, 63
def all_():
    A = {}; c, a = cuts('landlord'); t = a['trick'][0]; A['landlord'] = dict(idle=[c[0], c[2]], talk=[c[8], c[0]])
    c, a = cuts('undertow'); A['undertow'] = dict(idle=[c[0], c[2]], talk=[still(c[0], c[6], (56, 28, 90, 48))[0], c[0]])
    c, a = cuts('mill'); A['mill'] = dict(idle=[c[0]], talk=[c[1], c[0]])
    c, a = cuts('asker'); t = c[a['trick'][0] + 1].copy(); t[60:, 80:] = 0; op, _ = still(c[0], t, (28, 24, 70, 50)); A['asker'] = dict(idle=[c[0], c[2]], talk=[op, c[0]], blink=[c[6]])
    c, a = cuts('bookwyrm'); q = [f.copy() for f in c[:8]]; [f.__setitem__((slice(58, 90), slice(86, 100)), 0) for f in q]; A['bookwyrm'] = dict(idle=[q[0], q[1]], talk=[still(q[0], q[4], (44, 8, 90, 28))[0], q[0]], blink=[q[6]])
    c, a = cuts('cellarmother'); A['cellarmother'] = dict(idle=[c[0], c[2]], talk=[c[a['trick'][0]], c[0]])
    c, a = cuts('tangle'); A['tangle'] = dict(idle=[c[0], c[2]], talk=[c[a['trick'][0]], c[0]], blink=[c[6]])
    c, a = cuts('pond-man'); m = lambda n: gap(c[0], 12, 92, 46, n, low=72, bow=6); A['pondman'] = dict(idle=[c[0], c[2]], talk=[m(7), m(2)], blink=[c[6]])
    c, a = cuts('strawking'); m = lambda n: gap(c[0], 37, 70, 65, n, low=78); A['strawking'] = dict(idle=[c[0], c[2]], talk=[m(5), m(1)])
    c, a = cuts('twokings'); m = lambda n: gap(c[0], 36, 53, 64, n, low=68, bow=2); A['twokings'] = dict(idle=[c[0], c[2]], talk=[m(3), c[0]], blink=[c[6]])
    import borrow; u = borrow.play('umber', borrow.umber())   # looking at you, not at his own hair
    out = {k: {n: [sides(seams(f)) for f in v] for n, v in x.items()} for k, x in A.items()}; out['captain'] = captain(); out['umber'] = dict(idle=[u['idle']], talk=[u['talk'], u['talk2']], blink=[u['blink']], cross=[u['cross']], shock=[u['shock']]); return out
if __name__ == '__main__':
    A = all_()
    if sys.argv[1] == 'look': show([x.get(n, x['idle'])[i] for x in A.values() for n, i in (('idle', 0), ('talk', 0), ('blink', 0))], '/tmp/mon_lairs.png', 3, cols=6, gap=3)
    else:
        from palette import calm; z = Pack('n-lairs')
        for k, x in A.items():
            F, acts = [], {}
            for n, fps in (('idle', 1.6), ('talk', 6), ('blink', 0), ('cross', 0), ('shock', 0)):
                if n in x: acts[n] = [len(F), len(x[n])] + ([fps] if fps else []); F += x[n]
            z.add('bust/' + k, F, 50, 90, 'b', acts)
        z.write(1021)
