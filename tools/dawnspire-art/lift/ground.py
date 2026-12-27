"""The ground a fight stands on. One camera for every place: the horizon is row LINE, the fighters' feet are HC rows below it, and a thing on
the ground is as big as its feet's distance below the horizon says (HC rows down: full size; half of that: half size)."""
import numpy as np
from scipy import ndimage as nd
from palette import RAMPS, LIGHTS, ALL, LA, _l, W as WT, rgb, B4
HC, FAR = 110, 330   # how high the eye is, and how far off the fighters stand, in their own dots
W_, H_, LINE = 1280, 680, 380
def bay(h, w): return np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
_n = {}
def field(seed, size=512):
    """Smooth noise that goes round and round, 0 to 1."""
    if seed not in _n:
        g = np.random.default_rng(seed).random((size, size)); a = sum(nd.gaussian_filter(g, s, mode='wrap') / nd.gaussian_filter(g, s, mode='wrap').std() * k for s, k in ((2.2, .5), (6, .8), (15, 1.))); r = np.argsort(np.argsort(a.ravel())).reshape(a.shape) / a.size; _n[seed] = r
    return _n[seed]
def world(w=W_, h=H_ - LINE, cx=None):
    """For each dot of ground below the horizon: where it is, across and away, in the fighters' dots."""
    d = np.arange(h)[:, None] + .75; X = (np.arange(w)[None] - (w / 2 if cx is None else cx)) * HC / d; Z = np.broadcast_to(HC * FAR / d, X.shape); return X, Z, np.broadcast_to(d, X.shape)
def at(seed, X, Z, size, long=1.):
    """That noise lying on the ground, its patches about `size` dots across at the fighters' feet."""
    k = 15 / size * 2; f = field(seed); return nd.map_coordinates(f, [(Z * k / long) % 512, (X * k) % 512], order=1, mode='wrap')
def tones(v, cols, soft=.9):
    """v 0 to 1 over a few colours, dark to light, coming apart into each other in a 4 by 4 check."""
    c = rgb(cols) if isinstance(cols, str) else cols; h, w = v.shape; q = v * len(c) - .5; i = np.floor(q + .5 + (bay(h, w) - .5) * soft - 0).astype(int); o = np.zeros((h, w, 4), np.uint8); o[..., :3] = c[np.clip(i, 0, len(c) - 1)]; o[..., 3] = 255; return o
_lut = {}
def on_pal(o, ramps, mix=.9, lights='', soft=0):
    """A painted view on a few ramps of the palette and no others, each dot one of the two nearest, in a check."""
    P = np.concatenate([rgb(RAMPS[r]) for r in ramps.split()] + [rgb(LIGHTS[r]) for r in lights.split()]); L = _l(P); o = np.array(o).copy(); h, w = o.shape[:2]; a = o[..., :3].reshape(-1, 3)
    u, inv = np.unique(a // 3 * 3 + 1, axis=0, return_inverse=True); inv = inv.ravel(); A = np.empty((len(u), 2), int); T = np.empty(len(u)); WW = np.array([1.2, .7, .7])
    for s in range(0, len(u), 4096):
        l = _l(u[s:s + 4096]); d2 = (((l[:, None] - L[None]) * WW) ** 2).sum(2); i = d2.argmin(1); d = (L[None] - L[i][:, None]) * WW; v = (l - L[i]) * WW; q = (d ** 2).sum(2); t = np.where(q > 0, (d * v[:, None]).sum(2) / np.maximum(q, 1e-6), 0)
        e = ((v[:, None] - np.clip(t, 0, .5)[..., None] * d) ** 2).sum(2) + .12 * q; j = e.argmin(1); A[s:s + 4096] = np.stack([i, j], 1); T[s:s + 4096] = np.clip(t[np.arange(len(i)), j], 0, .5) * mix
    th = bay(h, w).ravel(); pick = np.where(th < T[inv], A[inv, 1], A[inv, 0]); o[..., :3] = P[pick].reshape(h, w, 3); return o
def settle_(o, ramps, lights='', mix=.9):
    m = o[..., 3] > 0; q = on_pal(o, ramps, mix, lights); q[~m] = 0; return q
def lonely(o, times=1, keep=None):
    """Dots with nobody of their own colour beside them take their neighbours' colour, unless they're part of a check."""
    o = o.copy()
    for _ in range(times):
        k = (o[..., 0].astype(int) << 16) | (o[..., 1].astype(int) << 8) | o[..., 2]; S = lambda y, x: np.roll(k, (y, x), (0, 1)); four = [S(1, 0), S(-1, 0), S(0, 1), S(0, -1)]; diag = [S(1, 1), S(1, -1), S(-1, 1), S(-1, -1)]
        alone = ~np.any([k == q for q in four], 0) & (np.sum([k == q for q in diag], 0) < 2); m = alone & (o[..., 3] > 0) & (np.roll(o[..., 3], 1, 1) > 0)
        if keep is not None: m &= ~keep
        l = np.roll(o, 1, 1); o[m] = l[m]
    return o
def haze(o, y0, y1, col, a0, a1, flat=1.):
    """Further off is paler and flatter: towards col by a0 at row y0 to a1 at row y1."""
    q = o.copy(); y = np.arange(y0, y1); k = np.linspace(a0, a1, len(y))[:, None, None]; c = q[y0:y1, :, :3].astype(float); g = nd.gaussian_filter(c, (3, 3, 0)); c = g + (c - g) * flat; q[y0:y1, :, :3] = np.clip(np.round(c + (np.array(rgb(col)[0]) - c) * k), 0, 255); return q
def lay_ground(o, g, m, y0=LINE):
    """Ground g (from the horizon down) into the view o wherever m says."""
    q = o.copy(); p = q[y0:]; p[m] = g[m]; return q
# ---- small things on the ground, each drawn at three sizes: near, middle, far
def small(o, rows, x, y, ink, flip=False):
    for j, r in enumerate(rows):
        r = r[::-1] if flip else r
        for i, c in enumerate(r):
            Y, X = y - len(rows) + 1 + j, x - len(r) // 2 + i
            if c != '.' and 0 <= Y < o.shape[0] and 0 <= X < o.shape[1]: o[Y, X] = [*rgb(ink[c])[0], 255]
TUFT = [['....a..b...', '.a..ab.ba..', '.ba.bb.b..a', '..bbabbb.ab', '..cbbcbbab.', '...cbbbcb..'], ['..a.b..', 'a.ab.a.', '.bbbbb.', '..cbc..'], ['a.b', 'bab', '.c.'], ['a.', 'bb']]
FERN = [['....aa...aa....', '..aabb.a.bbaa..', '.a.b.bbabb.b.a.', 'a.b...cbc..b.a.', '..a...bcb...a..', '......cc.......'], ['..a.a.a..', '.abbabba.', 'a.b.b.b.a', '...cbc...'], ['a.a.a', '.bbb.', '..c..']]
STONE = [['...aaaa...', '.aabbbbba.', 'abbbbbbccb', 'bbbbbcccdb', '.bccccddd.'], ['..aab..', '.abbbc.', 'abbbccd', '.bcddd.'], ['.ab.', 'abcd', '.cd.'], ['ab', 'cd']]
LEAF = [['.ab', 'abc', 'bc.'], ['ab', 'bc'], ['a']]
def strew(o, kind, n, ink, seed, where=None, y0=6, y1=None, sizes=(110, 62, 30), gap=0, clear=None):
    """n of a small thing over the ground, thicker further off because there's more ground there, each at the size its row asks for. where: a mask of the ground. clear: (x0, x1, d0, d1), left alone."""
    r = np.random.default_rng(seed); y1 = y1 or o.shape[0] - LINE; put = []; tries = 0
    while len(put) < n and tries < n * 30:
        tries += 1; z = r.random(); d = HC * FAR / (HC * FAR / y1 + z * (HC * FAR / max(y0, 1) - HC * FAR / y1)) if r.random() < .35 else y0 + r.random() * (y1 - y0); x = int(r.random() * o.shape[1]); d = int(d)
        if where is not None and not where[min(d, where.shape[0] - 1), x]: continue
        if clear and clear[0] < x < clear[1] and clear[2] < d < clear[3]: continue
        put.append((d, x, r.random() < .5))
    for d, x, f in sorted(put):
        i = sum(d < s for s in sizes[:len(kind) - 1]); small(o, kind[min(i, len(kind) - 1)], x, LINE + d, ink, f)
    return o
# ---- floors indoors. The wall stands WALL rows below the horizon, twice as far off as the fighters, so what's by it is half their size: just what his rooms are
WALL = 55
def tiles(a, b, size=52, seed=3, joint=None, wear=.5, cx=None, dim=1.):
    """Big square slabs, light and dark in turn, getting smaller the further off they lie. a, b: their colours, three each, dark to light."""
    X, Z, d = world(cx=cx); u, v = X / size + .5, Z / size; i, j = np.floor(u).astype(int), np.floor(v).astype(int); r = np.random.default_rng(seed).random((64, 64)); t = r[i % 64, j % 64]; n = at(seed, X, Z, 40); fine = at(seed + 1, X, Z, 9)
    q = .5 + (t - .5) * .34 + (n - .5) * wear * .7 + (fine - .5) * wear * .35; q -= np.clip((d - 185) / 260, 0, .3) + np.clip((75 - d) / 60, 0, .35); A, B = tones(q, a), tones(q, b); o = np.where(((i + j) % 2 == 0)[..., None], A, B)
    if joint: gx = np.abs(u - np.round(u)) * size * d / HC < .55; gz = np.abs(v - np.round(v)) * size * d * d / (HC * FAR) < .55; o[(gx | gz) & (d > 60)] = [*rgb(joint)[0], 255]
    return o.astype(np.uint8)
def runner(g, half, cols, edge, cx=None, seed=7, mark=None, fringe=None):
    """A carpet lying away from you down the middle of the floor. cols: three of its colour, dark to light; edge: the stripe along it; mark: a diamond every so often."""
    X, Z, d = world(cx=cx); n = at(seed, X, Z, 24); s = d / HC; q = .55 + (n - .5) * .22 - np.clip((d - 185) / 260, 0, .3) - np.clip((75 - d) / 60, 0, .3); c = tones(q, cols); a = np.abs(X); m = a < half; g = g.copy(); g[m] = c[m]
    e = (a < half - 5) & (a > half - 10); g[e] = [*rgb(edge)[0], 255]
    if mark: z = (Z % 74) / 74 * 2 - 1; k = np.abs(X) / (half * .42) + np.abs(z) * 1.5; g[(k < .8) & (k > .52)] = [*rgb(edge)[0], 255]; g[k < .24] = [*rgb(mark)[0], 255]
    o = (a >= half) & (a < half + 1.4 / s); g[o] = [*rgb('17131c')[0], 255]; return g
def under_wall(g, tall=16, k=.55):
    """The wall's own shadow on the floor, coming apart towards you."""
    r = np.arange(g.shape[0])[:, None]; m = (r >= WALL) & ((r - WALL) / tall < 1 - bay(*g.shape[:2])); g = g.copy(); g[m, :3] = np.round(g[m, :3] * k); return g
def meadow_path(cx, half, dirt, grass, seed=3, sun=.24, rough=60, lip='2b1a18', bend=0, reach=260, bold=.22):
    """Grass with a trodden way through it. half: how wide the way is, by row (its half). Gives the ground, where the way is, and the rows."""
    X, Z, d = world(cx=cx); n, n2 = at(seed, X, Z, 60), at(seed + 2, X, Z, 26); fr = d / HC; m = np.abs(X * fr - bend * np.clip(1 - d / HC, 0, 1)) < half(d) + ((n - .5) * rough + (n2 - .5) * rough * .4) * fr
    lit = np.exp(-((X * fr / 180) ** 2 + ((d - 112) / 62) ** 2)); v = .36 + (n - .5) * bold + (n2 - .5) * bold + lit * sun - np.clip((d - 175) / 420, 0, .16); g = tones(np.maximum(v, .24), dirt)
    gv = .34 + (n - .5) * bold * 1.4 + (n2 - .5) * bold + lit * sun - np.clip((d - 150) / 260, 0, .3); gr = tones(gv, grass); g[~m] = gr[~m]; rim = m & ~nd.binary_erosion(m, iterations=2); g[rim & (bay(*rim.shape) < .6), :3] = rgb(lip)[0]; return g, m, d
def cobbles(g, m, cx, cols, seed=5, size=17, joint='35323f'):
    """Round-shouldered paving stones on the way m, each a tone of its own, smaller the further off."""
    X, Z, d = world(cx=cx); v = Z / (size * 1.5); r = np.floor(v).astype(int); u = X / size + (r % 2) * .5 + (at(seed, X, Z, 50) - .5) * .5; i = np.floor(u).astype(int); t = np.random.default_rng(seed).random((97, 97))[r % 97, i % 97]; a, b = np.abs(u - i - .5) * 2, np.abs(v - r - .5) * 2; n = at(seed + 1, X, Z, 60)
    q = .5 + (t - .5) * .5 + (n - .5) * .4 - (a + b - 1) * .08; c = tones(q, cols, .6); gap = (a ** 5 + b ** 5 > .62) & (d > 66); c[gap] = [*rgb(joint)[0], 255]; g = g.copy(); g[m] = c[m]; return g
FLOWER = [['.a.a.', 'aba.a', '.a.b.', '..c..'], ['.a.', 'aba', '.c.'], ['a', 'c']]
RIPPLE = [['...aaaaaaa...', '.aabbbbbbbaa.', 'ab.........ba'], ['..aaaa..', 'abbbbbba'], ['aaaa']]
