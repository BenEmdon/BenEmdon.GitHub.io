"""Drawing by hand in numbered colours: small things dot by dot from rows of letters, bigger ones from shaded blocks, rounds and drops. Light comes from the top left, as in his rooms."""
import numpy as np
from land import *
from leaves import tones, R, onto, crop, crown, tree, fir, trunk
def q(c): # 'tile:4' as a number
    if not isinstance(c, str): return int(c)
    n, i = c.split(':'); i = int(i); return R[n][min(i, len(R[n]) - 1)] if n in R else NC + BR.index((n, i))
DITH = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16
def st(k, n):
    """n steps lighter (or darker) along the row it's in."""
    if k < 0 or k >= NC: return k
    a = R[WHERE[k][0]]; return a[max(0, min(len(a) - 1, WHERE[k][1] + n))]
class D:
    """A small sheet of numbers, nothing (-1) to begin with."""
    def __init__(s, w, h): s.w, s.h = w, h; s.k = np.full((h, w), -1)
    def r(s, x, y, w, h, c): s.k[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = q(c); return s
    def p(s, c, *pts):
        for x, y in pts:
            if 0 <= x < s.w and 0 <= y < s.h: s.k[y, x] = q(c)
        return s
    def map(s_, x_, y_, rows, **key):
        for j, r in enumerate(rows.split()):
            for i, c in enumerate(r):
                if c in key and 0 <= x_ + i < s_.w and 0 <= y_ + j < s_.h: s_.k[y_ + j, x_ + i] = q(key[c])
        return s_
    def f(s, x, y, w, h, fn, dither=True):
        """fn(u, v) from 0 to 1 across and down gives (tones, how light 0 to 1) or nothing."""
        for j in range(max(0, y), min(s.h, y + h)):
            for i in range(max(0, x), min(s.w, x + w)):
                z = fn((i - x + .5) / w, (j - y + .5) / h)
                if z is None: continue
                T, v = z; v = v * (len(T) - 1); a = int(np.floor(v)); s.k[j, i] = q(T[int(np.clip(a + (v - a > (DITH[j & 3, i & 3] if dither else .5)), 0, len(T) - 1))])
        return s
    def ball(s, cx, cy, rx, ry, T, line=None, sq=2., lx=-.45, ly=-.6, soft=.9, dither=False):
        """A round thing lit from the top left."""
        T = [q(t) for t in T]
        for j in range(s.h):
            for i in range(s.w):
                u, v = (i + .5 - cx) / rx, (j + .5 - cy) / ry; d = abs(u) ** sq + abs(v) ** sq
                if d > 1: continue
                z = np.sqrt(max(0, 1 - min(1, d))); t = .5 + (u * lx + v * ly) * .62 * soft + (z - .6) * .28; t = np.clip(t, 0, 1) * (len(T) - 1); a = int(t); s.k[j, i] = T[min(len(T) - 1, a + (t - a > (DITH[j & 3, i & 3] if dither else .5)))]
        if line is not None: s.rim(line, cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1)
        return s
    def rim(s, line, x0=0, y0=0, x1=None, y1=None):
        """The outside row of dots turned to the line's colour."""
        on = s.k >= 0; p = np.pad(on, 1); e = on & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); s.k[e] = q(line); return s
    def line(s, c, corners=False):
        """A line of dots round the outside of it all."""
        p = np.pad(s.k, 1, constant_values=-1); on = p >= 0; z = np.pad(on, 1); n = z[:-2, 1:-1] | z[2:, 1:-1] | z[1:-1, :-2] | z[1:-1, 2:]
        if corners: n |= z[:-2, :-2] | z[:-2, 2:] | z[2:, :-2] | z[2:, 2:]
        p[n & ~on] = q(c); s.k = p; s.h, s.w = p.shape; return s
    def on(s, b, x, y): onto(s.k, b.k if isinstance(b, D) else b, x, y); return s
    def flip(s): s.k = s.k[:, ::-1].copy(); return s
    def dim(s, n, x=0, y=0, w=None, h=None):
        a = s.k[y:None if h is None else y + h, x:None if w is None else x + w]; a[:] = np.vectorize(lambda c: st(int(c), n))(a) if a.size else a; return s
    def sym(s): # the left half again on the right
        w = s.w // 2; s.k[:, s.w - w:] = s.k[:, :w][:, ::-1]; return s
    def copy(s): d = D(1, 1); d.k = s.k.copy(); d.h, d.w = d.k.shape; return d
    def crop(s): s.k = crop(s.k); s.h, s.w = s.k.shape; return s
    def rgba(s): return rgba(np.maximum(s.k, 0), s.k >= 0)
def dd(k): d = D(1, 1); d.k = np.asarray(k).copy(); d.h, d.w = d.k.shape; return d
def of(o): return dd(idx(o))
def cut(n, x0, y0, x1, y1, shape, only=None, line=None, calm=2, skip=()):
    """A piece of one of his pictures by its outline: shape is corners in the picture's dots [(x, y), ...], or f(u, v) on -1 to 1."""
    a = pic(n)[y0:y1, x0:x1]; k = calmer(near(a, only, True), rounds=calm); h, w = k.shape
    if callable(shape): m = np.array([[shape((i + .5) / w * 2 - 1, (j + .5) / h * 2 - 1) for i in range(w)] for j in range(h)], bool)
    else:
        from PIL import ImageDraw
        im = Image.new('1', (w, h)); ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in shape], fill=1, outline=1); m = np.array(im)
    if skip: f = near(a, None, True); away = np.isin(f, [i for i in range(NC) if WHERE[i][0] in skip]) & m; lab_, cnt = nd.label(away); inner = nd.binary_erosion(m); near_edge = set(lab_[m & ~inner]) - {0}; m &= ~np.isin(lab_, list(near_edge)); lab_, cnt = nd.label(nd.binary_opening(m, np.ones((2, 2)))); z = np.bincount(lab_.ravel()); z[0] = 0; m &= nd.binary_dilation(np.isin(lab_, np.flatnonzero(z > z.max() * .2)))
    k = np.where(m, k, -1); d = dd(k)
    if line: d.rim(line)
    return d
def swap(d, **rows):
    """The same thing in other rows of colour: swap(d, clay='slate') or clay=('slate', -2)."""
    k = d.k.copy()
    for a, b in rows.items():
        b, o = b if isinstance(b, tuple) else (b, 0)
        for i, c in enumerate(R[a]): t = R[b]; k[d.k == c] = t[int(np.clip(round(i * (len(t) - 1) / (len(R[a]) - 1)) + o, 0, len(t) - 1))]
    return dd(k)
WOOD = ['wood:1', 'wood:3', 'wood:5', 'wood:6', 'wood:7', 'wood:8']; STONE = ['tile:3', 'tile:5', 'tile:7', 'tile:9', 'tile:11', 'putty:10']; GOLD = ['gold:2', 'gold:4', 'gold:6', 'gold:7', 'gold:8', 'gold:10']; IRON = ['slate:1', 'slate:3', 'slate:5', 'slate:7', 'slate:9']
def plank(d, x, y, w, h, T=('wood:2', 'wood:4', 'wood:5', 'wood:6', 'wood:7'), n=1, up=True, seed=1):
    """Boards side by side with their grain."""
    g = np.random.default_rng(seed); T = [q(t) for t in T]; m = max(1, n); each = (w if up else h) / m
    for j in range(h):
        for i in range(w):
            a, b = (i, j) if up else (j, i); c = int(a / each); v = a - c * each; t = 2 + ((c * 7 + seed) % 3 - 1) * .6
            if v < 1: t += 1
            elif v >= each - 1 and m > 1: t = 0
            elif v >= each - 2: t -= .6
            if (b * 3 + c * 11 + seed) % 23 < 3 and int(v) == int(each * .45): t -= .8
            d.k[y + j, x + i] = T[int(np.clip(round(t), 0, 4))]
    return d
def stones(d, x, y, w, h, T=('tile:2', 'tile:6', 'tile:8', 'tile:9', 'tile:11'), tall=6, long=11, seed=1):
    T = [q(t) for t in T]; g = np.random.default_rng(seed).random((60, 60))
    for j in range(h):
        row = (h - 1 - j) // tall; v = tall - 1 - (h - 1 - j) % tall
        for i in range(w):
            o = i + (row % 2) * (long // 2) + seed; c = o // long; u = o % long; t = 2 + (g[row % 60, c % 60] - .5) * 1.5 + (1 if v == 0 else -.6 if v == tall - 2 else 0) + (.4 if u == 1 else 0)
            d.k[y + j, x + i] = T[0] if v == tall - 1 or u == 0 else T[int(np.clip(round(t), 1, 4))]
    return d
