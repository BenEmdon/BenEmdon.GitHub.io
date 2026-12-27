"""Hair in long loose locks, each drawn by itself from back to front: dark under it, lit along its upper edge, a shine where it turns over the head, and an end that comes to a point and lifts."""
import numpy as np
from sculpt import bez
from palette import CALM
from lift import hexc
from move import BAYER
GREY = '35323f 4b4a58 656674 84868f a5a6a6 c7c5bb e4e0d2'
def lock(o, pts, r, ink=GREY, v=.6, shine=(.22, .14), split=2, seed=1, light=(-.5, -.8), line='241f2b', glow=0.):
    """pts: the way it lies. r: how thick at its root, its belly and near its end. split: how many finer strands show in it."""
    P = np.array(bez([(x, y, 0) for x, y in pts], 14)); xy = P[:, :2]; T = np.linspace(0, 1, len(P)); R_ = np.interp(T, (0, .12, .5, .86, 1), (r * .7, r, r * .92, r * .42, .35)); ink = [np.array(hexc(c), np.uint8) for c in (ink.split() if isinstance(ink, str) else ink)]; K = len(ink)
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
    """Lord Umber's: loose, down his back, the ends lifted by whatever it is that's always blowing in there. (behind him, down his back, over his brow)"""
    new = lambda: np.zeros((196, 190, 4), np.uint8); a, b, c = new(), new(), new(); L2 = '35323f'
    for i, (p, r, v) in enumerate((
        ([(74, 22), (98, 13), (124, 28), (140, 54), (162, 52)], 4.4, .40), ([(74, 22), (100, 20), (120, 44), (134, 70), (156, 74)], 4.8, .36), ([(74, 24), (96, 28), (112, 58), (122, 88), (142, 96)], 4.8, .36), ([(74, 24), (94, 30), (104, 64), (110, 100), (128, 116)], 4.6, .38),
        ([(80, 20), (112, 22), (132, 46), (150, 60), (168, 60)], 1.7, .5))): lock(a, p, r, v=v, seed=i, split=2 if r > 2 else 0)
    for i, (p, r, v) in enumerate((
        ([(76, 24), (96, 36), (105, 68), (108, 98), (122, 112)], 5., .48), ([(76, 26), (90, 42), (97, 74), (97, 106), (108, 124)], 5., .5), ([(75, 26), (84, 44), (90, 78), (87, 108), (95, 130)], 4.8, .52),
        ([(74, 19), (96, 15), (113, 32), (122, 58), (140, 64)], 4.6, .56), ([(74, 20), (94, 19), (107, 42), (115, 74), (130, 86)], 5., .58), ([(75, 21), (91, 25), (101, 52), (105, 84), (118, 100)], 5., .6),
        ([(75, 23), (86, 33), (93, 62), (93, 94), (102, 114)], 4.8, .62), ([(75, 24), (81, 38), (85, 66), (82, 96), (87, 122)], 4.4, .64), ([(80, 22), (99, 30), (110, 60), (118, 88), (132, 98)], 1.6, .8), ([(78, 26), (88, 50), (90, 84), (96, 112), (104, 118)], 1.5, .82))): lock(b, p, r, v=v, seed=i + 9, line=L2, split=2 if r > 2 else 0)
    for i, (p, r, v) in enumerate((([(92, 15), (80, 9), (68, 12), (60, 21), (58, 32)], 3.6, .58), ([(94, 17), (82, 12), (73, 17), (68, 27), (70, 38)], 3.8, .62), ([(96, 19), (84, 14), (75, 21), (72, 36), (77, 60)], 4.2, .66), ([(90, 13), (78, 10), (67, 19), (64, 26), (65, 33)], 1.4, .84))): lock(c, p, r, v=v, seed=i + 30, shine=(.4, .22), line=L2, split=2 if r > 2 else 0)
    return a, b, c
