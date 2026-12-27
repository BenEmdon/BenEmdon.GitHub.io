"""Hair in long loose locks, each drawn by itself from back to front: dark under it, lit along its upper edge, a shine where it turns over the head, and an end that comes to a point and lifts."""
import numpy as np
from sculpt import bez
from palette import CALM
from lift import hexc
from move import BAYER
GREY = '35323f 4b4a58 656674 84868f a5a6a6 c7c5bb e4e0d2'
def lock(o, pts, r, ink=GREY, v=.6, shine=(.22, .14), split=2, seed=1, light=(-.5, -.8), line='241f2b', glow=0., thin=False):
    """pts: the way it lies. r: how thick at its root, its belly and near its end. split: how many finer strands show in it."""
    P = np.array(bez([(x, y, 0) for x, y in pts], 14)); xy = P[:, :2]; T = np.linspace(0, 1, len(P)); R_ = np.interp(T, (0, .12, .5, .86, 1), (r * .7, r, r * .92, r * .42, .35)) if not thin else np.interp(T, (0, .12, .45, .7, .88, 1), (r * .7, r, r * .94, r * .62, r * .24, .3)); ink = [np.array(hexc(c), np.uint8) for c in (ink.split() if isinstance(ink, str) else ink)]; K = len(ink)
    x0, y0 = np.floor(xy.min(0) - r - 3).astype(int); x1, y1 = np.ceil(xy.max(0) + r + 4).astype(int); H, W = o.shape[:2]; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    if x1 <= x0 or y1 <= y0: return o
    Y, X = np.mgrid[y0:y1, x0:x1].astype(float); D = np.hypot(X[..., None] - xy[:, 0], Y[..., None] - xy[:, 1]) / 1.; i = (D - R_ * .6).argmin(-1); d = np.take_along_axis(D, i[..., None], -1)[..., 0]; t = T[i]; rr = R_[i]
    tan = np.gradient(xy, axis=0); tan /= np.linalg.norm(tan, axis=1, keepdims=True) + 1e-6; n = np.stack([-tan[:, 1], tan[:, 0]], 1); u = ((X - xy[i, 0]) * n[i, 0] + (Y - xy[i, 1]) * n[i, 1]) / np.maximum(rr, .5)
    m = d <= rr; ln = (d <= rr + 1.02) & ~m & (t < .985); L = np.array(light) / np.hypot(*light); side = u * (n[i, 0] * L[0] + n[i, 1] * L[1]) * 1.   # towards the light or away from it
    val = v + .24 * side - .10 * u ** 2 + .24 * np.exp(-((t - shine[0]) / shine[1]) ** 2) * (side > -.5) - .16 * np.clip((t - .55) / .45, 0, 1) + glow * np.exp(-(t / .5) ** 2)
    g = np.random.default_rng(seed)
    for k in range(split): c = -.55 + 1.1 * (k + .5) / split + (g.random() - .5) * .3; w = np.abs(u - c - .12 * np.sin(t * 5 + k)) * rr < .62; val = np.where(w & (t > .08) & (rr > 1.7), val - .17, val)
    b = (BAYER[(Y.astype(int) % 4), (X.astype(int) % 4)] + .5) / 16 - .5; q = np.clip(np.floor(np.clip(val, 0, .999) * K + b * .22), 0, K - 1).astype(int); a = o[y0:y1, x0:x1]
    a[ln & (a[..., 3] > 0)] = hexc(line); a[ln & (a[..., 3] == 0)] = hexc(line); a[m] = np.stack(ink)[q][m]; return o
def umber_hair():
    """Lord Umber's: loose, down his back, the ends lifted by whatever it is that's always blowing in there. Six big heavy clumps, each with a few strands showing in it. (behind him, down his back, over his brow, the strand in front of his ear)"""
    new = lambda: np.zeros((196, 190, 4), np.uint8); a, b, c, d = new(), new(), new(), new(); L2 = '241f2b'
    big = dict(line=L2, split=3, thin=True)
    for p, r, v, i in (([(84, 16), (116, 22), (134, 50), (150, 76), (174, 80)], 2.4, .46, 40), ([(84, 20), (108, 40), (120, 84), (138, 110), (160, 116)], 2.6, .40, 41)): lock(a, p, r, v=v, seed=i, split=1, line=L2, thin=True)
    lock(a, [(82, 15), (110, 11), (130, 38), (142, 62), (172, 72)], 8.6, v=.38, seed=1, **big)
    lock(a, [(82, 18), (108, 26), (121, 62), (128, 92), (154, 106)], 9.4, v=.42, seed=2, **big)
    lock(b, [(82, 24), (100, 44), (104, 90), (112, 122), (130, 138)], 2.4, v=.46, seed=42, split=1, line=L2, thin=True)
    lock(b, [(80, 20), (102, 30), (108, 72), (107, 106), (125, 128)], 9.6, v=.50, seed=9, **big)
    lock(b, [(78, 20), (90, 36), (94, 74), (88, 108), (99, 138)], 9., v=.58, seed=12, **big)
    lock(c, [(100, 18), (90, 7), (77, 7), (66, 13), (60.5, 29)], 6.6, v=.60, seed=30, shine=(.42, .2), split=2, line=L2, thin=True)
    lock(c, [(102, 24), (90, 12), (79, 15), (75, 34), (79, 62)], 6.6, v=.66, seed=31, shine=(.42, .2), split=3, line=L2)
    lock(d, [(88, 18), (82, 26), (78, 40), (82, 58)], 2.7, v=.70, seed=33, shine=(.3, .2), split=1, line=L2)
    return a, b, c, d
def umber_face(shut=False):
    """His face from the side: one light shape, one shaded shape for the cheek and the jaw, and the lids and the nose drawn the way the wizard's are."""
    from sculpt import text; from giants import poly; from palette import rgb
    H, W = 196, 190; o = np.zeros((H, W, 4), np.uint8); Y, X = np.mgrid[:H, :W]; B = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16 - .5; P = lambda *p: poly(H, W, p, False)
    neck = P((63, 54), (77, 46), (80, 68), (64, 68)); face = P((60, 20), (57, 30), (57, 34), (55, 37), (52, 41.5), (52, 43), (55, 44.5), (54, 47), (55.4, 48.6), (54.6, 50.6), (56, 52.4), (55, 55.5), (56.6, 59), (60.6, 60.6), (66, 58.4), (74, 51), (77, 40), (76, 20))
    o[neck] = hexc('6f5a72'); o[neck & (X > 71)] = hexc('4a3a5c'); o[np.roll(face, 2, 0) & neck] = hexc('4a3a5c'); o[np.roll(face, 1, 0) & neck] = hexc('241f2b'); o[face] = hexc('dcc0b0')
    sh = P((66, 41), (78, 36), (78, 54), (66, 62), (59.5, 61), (62, 56.5), (65.6, 51)) & face; deep = P((72, 38), (79, 36), (79, 54), (69, 58), (71, 48)) & face; o[sh] = hexc('a98e94'); o[deep] = hexc('6f5a72')
    e = P((65, 40), (67, 40), (67, 51), (61, 60), (59.5, 60), (64.4, 51)) & face; o[e & (((X + Y) % 2) == 0)] = hexc('a98e94')
    lit = P((58.6, 26), (62, 26), (61, 31), (58, 31)) | P((55.4, 38), (57.6, 37.5), (57, 42), (53, 42.6)) | P((57.6, 40.4), (64, 39), (63.6, 43), (59.6, 45.6), (57.6, 44)) | P((55.6, 53.6), (59, 54), (58.4, 58), (56.6, 57.4)); o[lit & face] = hexc('f6e0d0')
    on = o[..., 3] > 0; pd = np.pad(on, 1); edge = on & ~(pd[:-2, 1:-1] & pd[2:, 1:-1] & pd[1:-1, :-2] & pd[1:-1, 2:]); o[edge & (X < 66)] = hexc('452b22'); o[edge & (X >= 66)] = hexc('241f2b')
    K = dict(k='17131c', h='452b22', s='a98e94', w='f6ecd0', o='ff9a30', y='ffd048', r='b44a40', c='f6e0d0', m='8f5a5e')
    if shut: text(o, 55, 31, ['     hhhhh', '  hhhhhh  ', ' hhh sss  ', '   ssssss ', ' kkssskkk ', '  kkkkkk  ', '   sssss  '], K)
    else: text(o, 55, 31, ['     hhhhh', '  hhhhhhh ', ' hhhssss  ', '  kkkkkkk ', ' kwoyrkkk ', '  sorrk   ', '   ssss   '], K)
    text(o, 53, 42, ['  hh  ', '      ', '      ', '      ', '      ', ' hhhhhm', '   sss '], K); return o
def umber_ear():
    from sculpt import text; o = np.zeros((196, 190, 4), np.uint8)
    text(o, 74, 33, ['              hh ', '           hhhch ', '        hhhccbh  ', '     hhhcccbsh   ', '  hhhcccbbssh    ', ' hcccbbsssdh     ', ' hcbbssddsh      ', ' hcbsddssh       ', ' hbbsssbh        ', '  hbbbhh         ', '   hhh           '], dict(h='452b22', c='f6e0d0', b='dcc0b0', s='a98e94', d='6f5a72')); return o
