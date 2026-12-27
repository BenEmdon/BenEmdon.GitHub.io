"""The cards with creatures on them, drawn with the same hand as the ones you fight: a goose of gold, a toad, a black cat, and everybody who came along, running."""
import numpy as np
from cards import OWN, PLACE, W, H, lay, hx, noise, ours
from lift import hexc, lab
from sculpt import Sculpt, bez, text, solo

from palette import RAMPS
def put(o, t, x, y):
    h, w = t.shape[:2]
    for j in range(h):
        for i in range(w):
            if t[j, i, 3] and 0 <= y + j < o.shape[0] and 0 <= x + i < o.shape[1]: o[y + j, x + i] = t[j, i]
    return o
def none(): return np.zeros((H, W, 4), np.uint8)
def recolour(t, ink, skip=(), lift=0):
    """The same drawing in another stuff: every tone goes to the one as light in the new ramp."""
    o = t.copy(); m = t[..., 3] > 0; R = np.array([hexc(c)[:3] for c in ink.split()], np.uint8); L = lab(t[..., :3].reshape(-1, 3))[:, 0].reshape(m.shape); lo, hi = np.percentile(L[m], (4, 97)); k = np.clip(((L - lo) / (hi - lo) + lift) * len(R), 0, len(R) - 1).astype(int); o[..., :3] = np.where(m[..., None], R[k][..., :3], 0); return o
def goldgoose():
    from beast import goose
    g = goose(k=.86); L = lab(g[..., :3].reshape(-1, 3)).reshape(*g.shape[:2], 3); Q = np.mgrid[:g.shape[0], :g.shape[1]]; bill = (g[..., 3] > 0) & (L[..., 2] > 22) & ((Q[0] > g.shape[0] * .76) | (Q[1] < 9) & (Q[0] < 13)); t = recolour(g, '452b22 8a5424 b57c34 d4a24c d4a24c e8c878 f4e2ae', lift=-.07)
    b = recolour(np.where(bill[..., None], g, 0), '64202a 8e2f32 b44a40 cf7460') if bill.any() else t; t[bill] = b[bill]; dk = L[..., 0] < 16; t[dk & (g[..., 3] > 0)] = hexc('2b1a18')
    o = none(); ys, xs = np.where(t[..., 3] > 0); t = t[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = t.shape[:2]; put(o, t, 47 - w // 2, 44 - h)
    s = Sculpt(12, 10, 3); s.layer('5c3418 8a5424 b57c34 d4a24c e8c878 f4e2ae', [('e', 5.5, 4.5, 4.8, 3.8)]); put(o, solo(s.done()), 66, 36); a = lay(o, 'garden')
    for x, y, r in ((70, 12, 3), (28, 24, 2), (76, 30, 2)):
        for d in range(-r, r + 1): a[y + d, x] = a[y, x + d] = hx('f6ecd0' if abs(d) < r else 'e8c878')[0]
    return a
def toad():
    s = Sculpt(74, 50, 5); X, Y = s.X, s.Y; SK = '18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a'; BL = '5c3418 8f7a5e b59c78 d3bd94 ead9b4'
    for d in (-1, 1): l = s.layer(SK, [('e', 37 + d * 22, 34, 10, 9, d * 25), ('b', [(37 + d * 24, 38, 5), (37 + d * 27, 43, 3)])], k=3, z=0, tint=-.04); s.grain(l, 5, .1, 3)
    b = s.layer(SK, [('e', 37, 30, 23, 14), ('e', 37, 22, 19, 9.5), ('e', 26, 14, 6.4, 6), ('e', 48, 14, 6.4, 6)], k=3, z=5, deep=5, tint=-.07); s.grain(b, 6, .12, 4)
    th = s.layer(BL, [('e', 37, 35, 16, 8)], k=1, z=7, cut=Y > 29 + .012 * (X - 37) ** 2, tint=-.06, edge=False); s.bands(th, lambda x, y: np.where(np.abs(y - 36 + .01 * (x - 37) ** 2) < .8, -1, 0), .16)
    for d in (-1, 1): s.layer(SK, [('b', [(37 + d * 15, 34, 4.4), (37 + d * 13, 41, 3.4)]), ('b', [(37 + d * 13, 42.5, 2.6), (37 + d * 18, 44, 1.6)]), ('b', [(37 + d * 13, 42.5, 2.6), (37 + d * 9, 44.4, 1.6)])], k=1, z=9)
    for x, y, r in ((20, 27, 2.2), (55, 26, 2.4), (31, 11.5, 1.4), (43, 18, 1.6), (33, 19, 1.3), (59, 32, 1.8), (16, 33, 1.7), (50, 21, 1.4)): s.layer(SK, [('e', x, y, r, r * .8)], z=8 if y > 24 else 8, tint=.12)
    o = solo(s.done()); K = dict(k='17131c', g='d4a24c', G='8a5424', l='f6ecd0', d='18261f', m='263d2c')
    text(o, 21, 11, [' dddddddd ', 'ddGGGGGGdd', ' dgkkkkgd ', ' dglkkkgd ', '  dggggd  '], K); text(o, 43, 11, [' dddddddd ', 'ddGGGGGGdd', ' dgkkkkgd ', ' dglkkkgd ', '  dggggd  '], K)
    for x in range(17, 58): y = int(round(28 - .012 * (x - 37) ** 2 + (1.6 if abs(x - 37) > 18 else 0))); o[y, x] = hexc('17131c'); o[y + 1, x] = hexc('3a5a38' if x % 2 else '263d2c') if 19 < x < 55 else o[y + 1, x]
    text(o, 34, 21, ['m    m'], K); c = none(); ys, xs = np.where(o[..., 3] > 0); return lay(put(c, o[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 50 - (xs.max() - xs.min()) // 2, 45 - (ys.max() - ys.min())), 'badroom')
def jinx():
    """A black cat with her back up, and every hair with it."""
    s = Sculpt(72, 47, 7, light=(-.45, -.7, .45), k=.86, oy=3); SK = '17131c 201830 2c2e34 38284c 57406e'; T = -.04
    tl = s.layer(SK, [('b', bez([(56, 28, 3.6), (66, 22, 4.6), (64, 11, 4.8), (70, 4, 2)]))], z=0, tint=T); s.fur(tl, lambda x, y: (1 if x > 64 else -1, -.7), 5, 4, 1.4, 3, .1)
    for a, b_, c, z in ((28, 26, 24, 1), (52, 54, 57, 1), (33, 33, 31, 4), (48, 49, 51, 4)): s.layer(SK, [('b', [(a, 28, 4.6), (b_, 38, 2.8), (c, 46, 2.2)]), ('b', [(c, 46.6, 2), (c - 3, 47, 1.6)])], k=1, z=z, tint=T - (z < 2) * .1)
    b = s.layer(SK, [('b', bez([(24, 25, 7), (32, 13, 8), (43, 12, 8.4), (54, 25, 8)]))], k=2, z=3, deep=5, tint=T); s.fur(b, lambda x, y: ((x - 40) * .05, -1), 5, 4.4, 1.5, 5, .14, where=s.Y < 15)
    h = s.layer(SK, [('e', 17, 25, 9.4, 8), ('e', 13, 28.5, 4.4, 3.2), ('b', [(12, 20, 3), (9, 11, .6)]), ('b', [(22, 19, 3.2), (23, 9.5, .6)])], k=1.2, z=7, tint=T + .05)
    o = solo(s.done()); K = dict(k='17131c', g='e8c878', G='b57c34', w='f6ecd0', r='b44a40', p='7c6290'); x, y = s.at(12, 24); text(o, x - 3, y - 1, ['kk    ', 'ggkk  ', 'gkgg  ', ' gg   '], K); text(o, x + 5, y - 1, ['     k', '  kkgg', '  ggkg', '   gg '], K); text(o, x, y + 4, ['r'], K); text(o, x - 3, y + 6, ['kkkkkk', ' w  w '], K)
    c = none(); ys, xs = np.where(o[..., 3] > 0); q = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return lay(put(c, q, 50 - q.shape[1] // 2, 46 - q.shape[0]), 'badroom')
def mapped(n):
    import json, os; from PIL import Image
    d = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/img/game/'; e = json.load(open(d + 'n-pals.json'))['map/' + n]; q = e['q'][0]; return np.array(Image.open(d + e['s'] + '.png').convert('RGBA'))[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]
def stampede():
    """Straight at you, all of them."""
    t = none()
    for n, x, foot in (('bear', 50, 46), ('hedgehog', 15, 42), ('snowman', 86, 41)): a = mapped(n); put(t, a, x - a.shape[1] // 2, foot - a.shape[0])
    a = lay(t, 'dust'); D = [hx(c)[0] for c in ('b59c78', 'd3bd94', 'ead9b4')]
    for i, (x, y, r) in enumerate(((1, 42, 6), (10, 45, 5), (21, 44, 6), (31, 46, 4), (69, 46, 4), (77, 44, 6), (89, 45, 5), (98, 42, 6))):
        for j in range(max(0, y - r), min(H, y + r)):
            for g in range(max(0, x - r), min(W, x + r)):
                d = np.hypot(g - x, (j - y) * 1.25) / r
                if d < 1 and (d < .78 or (g + j) % 2): a[j, g] = D[int(np.clip(1.9 - (j - y + (g - x) * .6) / r * 1.4 + ((g + j) % 2) * .4, 0, 2))]
    return a
CARDS = dict(goldgoose=goldgoose, toad=toad, jinx=jinx, stampede=stampede)
if __name__ == '__main__':
    from lift import show
    show([np.dstack([np.clip(f(), 0, 255).astype(np.uint8), np.full((H, W), 255, np.uint8)]) for f in CARDS.values()], '/tmp/mon_bc.png', 9, cols=2, gap=4)
