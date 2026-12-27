"""For what the owner didn't draw: rounded shapes lit from the upper left, in a handful of tones with a check where two meet,
   dark round the outside and where one part stands in front of another. The same recipe his own sheets follow (STYLE.md)."""
import numpy as np
from scipy import ndimage as nd
from lift import hexc
from move import BAYER
LIGHT = np.array([-.52, -.66, .54])
def noise(H, W, k, seed):
    r = np.random.default_rng(seed).random((H // k + 3, W // k + 3)); return nd.zoom(r, k, order=1)[:H, :W]
class Clay:
    """c = Clay(w, h); c.ball(x, y, rx, ry, ink, z=0); c.limb([(x, y, r), ...], ink); o = c.done()"""
    def __init__(s, w, h, seed=1, k=1.):
        """k: the same thing drawn at another size, dots and all."""
        s.k = k; w = int(round(w * k)); h = int(round(h * k))
        s.w, s.h = w, h; s.Z = np.full((h, w), -1e9); s.N = np.zeros((h, w, 3)); s.M = np.full((h, w), -1); s.P = np.full((h, w), -1); s.T = np.zeros((h, w)); s.inks = []; s.n = 0; s.seed = seed; s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.after = []
    def _ink(s, ink):
        ink = tuple(ink); 
        if ink not in s.inks: s.inks.append(ink)
        return s.inks.index(ink)
    def put(s, m, z, n, ink, tint=0., part=None, over=False):
        """m: where. z: how near. n: which way it faces. part: things with the same number have no line between them."""
        w = m & ((z > s.Z) | over); s.Z[w] = z[w]; s.N[w] = n[w]; s.M[w] = s._ink(ink); s.P[w] = s.n if part is None else part; t = np.broadcast_to(tint, m.shape); s.T[w] = t[w]; s.n += 1; return s
    def ball(s, x, y, rx, ry, ink, z=0, tilt=0, tint=0., part=None, flat=1., top=None, cut=None):
        k_ = s.k; x, y, rx, ry, z = x * k_, y * k_, rx * k_, ry * k_, z * k_; a = np.radians(tilt); dx, dy = s.X - x, s.Y - y; u = (dx * np.cos(a) + dy * np.sin(a)) / rx; v = (-dx * np.sin(a) + dy * np.cos(a)) / ry; q = 1 - u * u - v * v; m = q > 0
        if cut is not None: m &= cut(s.X / k_, s.Y / k_)
        k = np.sqrt(np.maximum(q, 0)); nx, ny = u / rx * min(rx, ry), v / ry * min(rx, ry); X = nx * np.cos(a) - ny * np.sin(a); Y = nx * np.sin(a) + ny * np.cos(a); n = np.stack([X, Y, k * flat + 1e-3], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; return s.put(m, z + k * min(rx, ry), n, ink, tint, part)
    def limb(s, pts, ink, z=0, tint=0., part=None):
        """A tube through the points, each with its own thickness: (x, y, r) or (x, y, r, z)."""
        best = np.full((s.h, s.w), -1e9); N = np.zeros((s.h, s.w, 3)); m = np.zeros((s.h, s.w), bool); z *= s.k; pts = [tuple(v * s.k for v in ((*p, 0) if len(p) == 3 else p)) for p in pts]
        for (x0, y0, r0, z0), (x1, y1, r1, z1) in zip(pts, pts[1:]):
            dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy + 1e-9; t = np.clip(((s.X - x0) * dx + (s.Y - y0) * dy) / L, 0, 1); r = r0 + (r1 - r0) * t; ex, ey = s.X - x0 - dx * t, s.Y - y0 - dy * t; d = np.hypot(ex, ey); k = np.sqrt(np.maximum(r * r - d * d, 0)); zz = z + z0 + (z1 - z0) * t + k; w = (d < r) & (zz > best); best[w] = zz[w]; n = np.stack([ex, ey, k + .15 * r], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; N[w] = n[w]; m |= w
        return s.put(m, best, N, ink, tint, part)
    def slab(s, pts, ink, z=0, n=(0, 0, 1), tint=0., part=None, over=False):
        """Something flat with corners."""
        from move import poly
        m = poly((s.h, s.w), *[(x * s.k, y * s.k) for x, y in pts]); z *= s.k; n = np.array(n, float); n /= np.linalg.norm(n); return s.put(m, np.full((s.h, s.w), float(z)), np.broadcast_to(n, (s.h, s.w, 3)), ink, tint, part, over)
    def moss(s, x0, y0, x1, y1, z, r=3., n=14, ink=None, seed=1, tint=.0, deep=1.6):
        """A tuft of it, from x0, y0 to x1, y1."""
        g = np.random.default_rng(seed); p = s.n + 9000
        for i in range(n): u = (i + g.random()) / n; q = r * (.55 + g.random() * .7) * (.55 + 1.1 * np.sin(u * np.pi)); s.ball(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + (g.random() - .35) * r * deep, q, q * .82, ink or MOSS, z=z + g.random() * 3, tint=tint + (g.random() - .5) * .12)
        return s
    def tex(s, m, amount): s.T = s.T + np.where(m, amount, 0); return s
    def where(s, ink): return s.M == s._ink(ink)
    def dot(s, o, *what):
        for c, x, y, w, h in what: X, Y = int(round(x * s.k)), int(round(y * s.k)); o[Y:Y + max(1, int(round(h * s.k))), X:X + max(1, int(round(w * s.k)))] = hexc(c)
        return o
    def later(s, f): s.after.append(f); return s
    def done(s, line='18121e', check=.16, rough=.1, inner=2.2, power=1.3):
        """rough: how uneven it is. inner: how far in front something has to be to get a line. check: how much of the check there is."""
        on = s.M >= 0; v = (s.N @ LIGHT) * .5 + .5; v = np.clip(v, 0, 1) ** power + s.T; v = v + (noise(s.h, s.w, 5, s.seed) - .5) * rough * 1.6 + (np.random.default_rng(s.seed).random((s.h, s.w)) - .5) * rough * .6
        b = (np.tile(BAYER, (s.h // 4 + 1, s.w // 4 + 1))[:s.h, :s.w] + .5) / 16 - .5; o = np.zeros((s.h, s.w, 4), np.uint8)
        for i, ink in enumerate(s.inks):
            m = s.M == i; K = len(ink); t = np.clip(np.floor((v + b * check) * K), 0, K - 1).astype(int); pal = np.array([hexc(c) for c in ink], np.uint8); o[m] = pal[t[m]]
        # a line where something nearer stands in front
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            Zn = np.roll(s.Z, d, ax); Pn = np.roll(s.P, d, ax); Mn = np.roll(on, d, ax); e = on & Mn & (Pn != s.P) & (Zn - s.Z > inner); L = np.array(hexc(line)); o[e, :3] = (o[e, :3] * .28 + L[:3] * .72).astype(np.uint8)
        g = np.pad(on, 1); out = (g[:-2, 1:-1] | g[2:, 1:-1] | g[1:-1, :-2] | g[1:-1, 2:]) & ~on; o[out] = hexc(line)
        for f in s.after: o = f(o) if f(o) is not None else o
        return o
# inks, darkest first, taken off his sheets
RED = ('4a1420', '7c2028', 'ac3430', 'd2553c', 'ee8258', 'fcc08c'); CREAM = ('6e5044', 'a07e62', 'cdaa80', 'ecd2a4', 'fbf0cf'); MOSS = ('1c3a2c', '2c5a34', '4a7c3c', '76a044', 'aecb5c'); BARK = ('24141a', '40241e', '643a26', '8c5a34', 'b88450'); STONE = ('26263a', '3c4058', '5a6278', '808898', 'a8b0b8'); SANDY = ('4a2c1c', '7c4a26', 'b07434', 'd9a050', 'f2cc80'); GHOST = ('2a5a6a', '4a8a90', '84c0b8', 'bfe4d4', 'effcec'); NUT = ('3a1c14', '64321c', '945026', 'c07a38', 'e6ac5c'); GOLD = ('5a3010', '94581a', 'd09028', 'f4c848', 'fff0a4'); SHADE = ('0c0812', '181024', '2a1c3c', '40305a'); STEEL = ('1c1c30', '3a4058', '667088', '9aa6b4', 'dce6ea')
