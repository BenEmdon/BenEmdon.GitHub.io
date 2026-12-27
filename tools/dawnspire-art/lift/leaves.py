"""Trees and bushes the way he draws them: a crown of leaf clumps laid like scales, pale at the top left and deep at the foot, dark round the outside, a short brown root. Drawn here at whatever size the map needs, since his are all one size."""
import numpy as np
from land import *
def ramp(name): return [i for i in range(NC) if WHERE[i][0] == name]
R = {k: ramp(k) for k in [*RAMPS, *EXTRA]}
def tones(*names):
    """'mead:1-9' : part of a row of colours, dark to light."""
    out = []
    for s in names:
        n, _, r = s.partition(':'); a = R[n]
        if r: i, _, j = r.partition('-'); a = a[int(i):int(j or i) + 1]
        out += a
    return out
DARKS = ('moss:0-1', 'leaf:0-1')
KINDS = {  # line, then dark to light
    'green': (R['moss'][0], tones('mead:0-0', 'mead:1-1', 'mead:3-3', 'mead:4-4', 'mead:6-6', 'mead:7-7', 'turf:8-8', 'turf:9-9', 'turf:10-10')),
    'deep': (R['moss'][0], tones('leaf:2-2', 'mead:0-0', 'mead:1-1', 'mead:2-2', 'mead:3-3', 'mead:4-4', 'mead:5-5', 'mead:6-6', 'mead:8-8')),
    'light': (R['moss'][0], tones('mead:1-1', 'mead:2-2', 'mead:4-4', 'mead:6-6', 'turf:7-7', 'turf:8-8', 'turf:9-9', 'turf:10-10', 'turf:12-12')),
    'autumn': (R['wood'][0], tones('wood:2-2', 'clay:1-1', 'clay:3-3', 'clay:5-5', 'gold:5-5', 'gold:6-6', 'gold:7-7', 'gold:8-8', 'gold:9-9')),
    'olive': (R['leaf'][0], tones('leaf:2-2', 'leaf:3-3', 'leaf:5-5', 'leaf:6-6', 'leaf:8-8', 'leaf:9-9', 'leaf:10-10', 'leaf:11-11', 'leaf:12-12')),
    'pink': (R['rose'][0], tones('rose:1-1', 'rose:2-2', 'rose:3-3', 'rose:4-4', 'rose:5-5', 'rose:6-6', 'rose:7-7', 'rose:8-8')),
    'dry': (R['wood'][1], tones('wood:3-3', 'sand:0-0', 'wood:5-5', 'sand:2-2', 'sand:3-3', 'gold:6-6', 'sand:5-5', 'sand:6-6')),
}
def dome(u, v):
    """His crowns: a round top, widest a little below the middle, tucked in at the foot."""
    c = .18; q = (v - c) / (1 + c) if v < c else (v - c) / (1 - c) * .94; return abs(u) ** 2.1 + abs(q) ** (1.9 if v < c else 2.6) < 1.02
def crown(w, h, kind='green', r=4.6, seed=1, shape=None, lean=0., deep=1., bits=0):
    """The leafy part: w by h dots, clumps laid in rows like scales, the same each side of the middle as his are, with a little wander so no two trees match. shape(u, v): inside or not, both from -1 to 1."""
    line, T = KINDS[kind]; g = np.random.default_rng(seed); W, H = w + 4, h + 4; k = np.full((H, W), -1.); Y, X = np.mgrid[0:H, 0:W]; cx, cy = (W - 1) / 2, (H - 1) / 2; n = len(T)
    inside = shape or dome; pts = []; gap = r * 1.22; rows = max(2, int(round((h - r * 1.7) / gap))); step = r * 1.72
    for j in range(rows + 1):
        y = 1.6 + r * .85 + j * (h - r * 1.75) / rows; odd = j % 2
        for i in range(0, int(w / step) + 2):
            x = (i + .5 * odd) * step; q = r * (.96 + g.random() * .16); u, v = x / (w / 2 - q * .5), (y - cy) / (h / 2 - q * .35)
            if inside(u, v):
                jy, jx = (g.random(2) - .5) * (.5, .7); pts.append((y + jy, cx + x + jx, q))
                if x > .1: pts.append((y + jy * .5, cx - x + jx, q))
    for y, x, q in sorted(pts, reverse=True):
        v = (y - 2) / h; u = (x - cx) / (w / 2); base = 1.02 - v * .98 - abs(u) ** 1.7 * .24 - u * .07 + (g.random() - .5) * .07; base = base * deep + (1 - deep) * .5
        d = ((X - x) / q) ** 2 + ((Y - y) / (q * .98)) ** 2; m = d < 1; dy = (Y - y) / q; k[m] = np.clip(base * n + .15, 0, n - 1)
        top = m & (d < .5) & (dy < .1); k[top] += .8; foot = m & (d > .66) & (dy > .15); k[foot] -= 1.1
    on = k >= -2.; on &= np.isfinite(k) & (k != -1.); o = np.full((H, W), -1); t = np.clip(np.floor(k), 0, n - 1).astype(int); o[on] = np.array(T)[t[on]]
    p = np.pad(on, 1); edge = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~on; o[edge] = line
    low = on & ~np.roll(on, -1, 0); o[low & (Y > cy)] = T[0]
    return o
def onto(a, b, x, y):
    """Lay b over a, its corner at x, y. Both numbers, -1 for nothing."""
    h, w = b.shape; H, W = a.shape; x, y = int(round(x)), int(round(y)); y0, x0 = max(0, y), max(0, x); y1, x1 = min(H, y + h), min(W, x + w)
    if y1 > y0 and x1 > x0: s = b[y0 - y:y1 - y, x0 - x:x1 - x]; m = s >= 0; a[y0:y1, x0:x1][m] = s[m]
    return a
def trunk(w, h, kind='wood', flare=2, seed=1):
    """Bark in long grain, splayed at the ground."""
    T = tones('wood:0-0', 'wood:1-1', 'wood:2-2', 'wood:4-4', 'wood:5-5', 'wood:6-6') if kind == 'wood' else tones('plum:0-0', 'plum:1-1', 'plum:2-2', 'stone:1-1', 'stone:2-2', 'stone:3-3'); g = np.random.default_rng(seed); W = w + flare * 2 + 2; o = np.full((h, W), -1); cx = W / 2 - .5
    for y in range(h):
        e = max(0, y - (h - 4)) / 3; half = w / 2 + flare * e
        for x in range(W):
            u = (x - cx) / half
            if abs(u) <= 1:
                if y > h - 3 and (int(x) % 4 == 1): continue
                t = .62 - u * .42 - (.3 if y < 3 else 0) + (-.22 if (x * 7 + (y // 5) * 3) % 5 == 0 else 0); o[y, x] = T[0] if abs(u) > 1 - 1.1 / half else T[int(np.clip(t * 5 + .4, 1, 5))]
    return o
def tree(w=27, h=33, kind='green', seed=1, r=4.2, tw=6, th=7, shape=None):
    """Crown and foot, h dots from top to ground."""
    c = crown(w, h - th + 3, kind, r, seed, shape); t = trunk(tw, th + 2, seed=seed); H = h + 4; W = c.shape[1]; o = np.full((H, W), -1); onto(o, t, (W - t.shape[1]) / 2, H - t.shape[0] - 1); onto(o, c, 0, 0); return crop(o)
def crop(o): ys, xs = np.flatnonzero((o >= 0).any(1)), np.flatnonzero((o >= 0).any(0)); return o[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
def fir(w=22, h=44, kind='deep', seed=1, tiers=5):
    """A pointed one, in skirts."""
    line, T = KINDS[kind]; W, H = w + 2, h + 2; o = np.full((H, W), -1); t = trunk(4, 7, flare=1, seed=seed); onto(o, t, (W - t.shape[1]) / 2, H - 7); cx = W / 2 - .5; g = np.random.default_rng(seed)
    for k in range(tiers - 1, -1, -1):
        top = 1 + k * (h - 8) / (tiers + .6); bot = top + (h - 8) / tiers * 1.75; half0 = w / 2 * (.36 + .64 * (k + 1) / tiers)
        for y in range(int(top), int(bot) + 1):
            v = max(0, (y - top) / (bot - top)); half = half0 * v ** .8
            for x in range(W):
                u = (x - cx); zig = 1.6 * abs(((x + k * 2) % 5) - 2) / 2
                if abs(u) <= half and y <= bot - zig and 0 <= y < H:
                    b = .78 - v * .52 - u / w * .5 - k / tiers * .16 + .08 * ((x + y * 2) % 5 == 0); e = abs(u) > half - 1 or y > bot - zig - 1; o[y, x] = T[0] if e else T[int(np.clip(b * len(T), 0, len(T) - 1))]
    on = o >= 0; p = np.pad(on, 1); edge = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~on; o[edge] = line; return crop(o)
pal = lambda k: rgba(np.maximum(k, 0), k >= 0)
if __name__ == '__main__':
    a = pic(48); D = {'his': rgba(calmer(near(a[360:402, 280:330], lights=True)))}
    his = pic(49); D['his2'] = rgba(calmer(near(his[405:460, 0:90], lights=True)))
    for s in range(3): D[f'small{s}'] = pal(tree(27, 33, ['green', 'light', 'deep'][s], s + 1))
    D['tall'] = pal(tree(36, 56, 'green', 4, r=5, tw=8, th=12)); D['tall2'] = pal(tree(40, 62, 'deep', 5, r=5, tw=8, th=13)); D['big'] = pal(tree(58, 78, 'green', 6, r=6, tw=11, th=17)); D['autumn'] = pal(tree(58, 78, 'autumn', 7, r=6, tw=11, th=17)); D['pink'] = pal(tree(54, 74, 'pink', 8, r=5.5, tw=10, th=16))
    D['bush'] = pal(crop(crown(24, 17, 'green', 3.8, 3))); D['bush2'] = pal(crop(crown(18, 14, 'light', 3.4, 5))); D['fir'] = pal(fir()); D['fir2'] = pal(fir(28, 60, 'deep', 3, 6)); D['dry'] = pal(crop(crown(24, 18, 'dry', 3.4, 5))); D['olive'] = pal(tree(27, 33, 'olive', 9))
    print(sheet(D, '/tmp/map_l.png', up=5, cols=1900))
