"""For what the owner didn't draw, second try: bodies as one skin over their muscles and bones, lit properly, in the palette's own ramps,
   with fur, stone, cloth and bark built out of clusters the way his creatures have them (STYLE.md, "Monsters: one hand").
   s = Sculpt(w, h); L = s.layer(ramp, masses, k=4); s.fur(L, ...); o = s.done()"""
import numpy as np
from scipy import ndimage as nd
from lift import hexc
from palette import RAMPS, LIGHTS
from move import BAYER, poly
LIGHT = np.array([-.55, -.62, .56])
def ramp(s):
    """'sand' or 'sand 1:5' (which tones of it), several with +: 'wood 0:2 + sand 0:4'."""
    out = []
    for p in s.split('+'):
        n, *r = p.split(); both = {**RAMPS, **LIGHTS}
        if n not in both: out += p.split(); continue
        c = both[n].split()
        if r: a, b = r[0].split(':'); c = c[int(a or 0):int(b) if b else None]
        out += c
    return out
def noise(H, W, k, seed):
    r = np.random.default_rng(seed).random((H // k + 3, W // k + 3)); return nd.zoom(r, k, order=1)[:H, :W]
def bez(pts, n=8):
    """A smooth line through points of any length (x, y, r, z...)."""
    P = np.array([pts[0], *pts, pts[-1]], float); out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False): out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(P[-1])]
def along(*lines):
    """Which way hair lies: with the nearest of these lines."""
    P = []; 
    for l in lines:
        b = np.array([p[:2] for p in bez(l, 6)]); d = np.gradient(b, axis=0); P.append(np.concatenate([b, d], 1))
    P = np.concatenate(P)
    def f(x, y): i = ((P[:, 0] - x) ** 2 + (P[:, 1] - y) ** 2).argmin(); return P[i, 2], P[i, 3]
    return f
class Layer: pass
class Sculpt:
    def __init__(s, w, h, seed=1, light=LIGHT, oy=0, k=1., ox=0):
        """oy, ox: how much room over and beside the drawing's own nought. k: how many dots to one of its units, so the same body can be built smaller with the same size of hair and stone."""
        s.w, s.h = w, h; s.seed = seed; s.L = np.array(light) / np.linalg.norm(light); s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.Y0, s.X0 = s.Y, s.X; s.Y = s.Y / k - oy; s.X = s.X / k - ox; s.oy, s.ox, s.k = oy, ox, k; s.layers = []; s.point = None
    def at(s, x, y): return int(round((x + s.ox) * s.k)), int(round((y + s.oy) * s.k))
    def egg(s, x, y, rx, ry, tilt=0, z=0, rz=None):
        """(distance-ish, height) of an egg."""
        a = np.radians(tilt); dx, dy = s.X - x, s.Y - y; u = (dx * np.cos(a) + dy * np.sin(a)) / rx; v = (-dx * np.sin(a) + dy * np.cos(a)) / ry; q = np.sqrt(u * u + v * v) + 1e-6; m = min(rx, ry); rz = m if rz is None else rz
        return (q - 1) * m, z + rz * np.where(q < 1, np.sqrt(np.maximum(1 - q * q, 0)), -(q - 1) * 1.6)
    def bone(s, pts, z=0, flat=1.):
        """A tapering limb through (x, y, r[, z])."""
        D = np.full((s.h, s.w), 1e9); Z = np.full((s.h, s.w), -1e9); pts = [(*p, 0)[:4] for p in pts]
        for (x0, y0, r0, z0), (x1, y1, r1, z1) in zip(pts, pts[1:]):
            dx, dy = x1 - x0, y1 - y0; t = np.clip(((s.X - x0) * dx + (s.Y - y0) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1); r = r0 + (r1 - r0) * t; d = np.hypot(s.X - x0 - dx * t, s.Y - y0 - dy * t); q = d / np.maximum(r, .1)
            zz = z + z0 + (z1 - z0) * t + flat * r * np.where(q < 1, np.sqrt(np.maximum(1 - q * q, 0)), -(q - 1) * 1.6); D = np.minimum(D, d - r); Z = np.maximum(Z, zz)
        return D, Z
    def layer(s, ink, masses, k=3., z=0, tint=0., cut=None, deep=3.5, ao=.05, check=.3, line=None, soft=.8, edge=True):
        """One skin over masses: tuples ('e', x, y, rx, ry[, tilt, z, rz]) or ('b', [(x, y, r[, z])...][, z]). k: how softly they run into one another."""
        l = Layer(); D, Z = [], []
        for m in masses:
            d, h = s.egg(*m[1:]) if m[0] == 'e' else s.bone(*m[1:]); D.append(d); Z.append(h)
        D = np.stack(D); Z = np.stack(Z)
        if k > 0: d = -k * np.log(np.exp(-np.clip(D, -60, 60) / k).sum(0)); base = Z.max(0); l.Z = base + k * np.log(np.exp(np.clip((Z - base) / k, -40, 0)).sum(0))
        else: d = D.min(0); l.Z = Z.max(0)
        l.m = d < 0
        if cut is not None: l.m &= cut
        l.ink = ramp(ink) if isinstance(ink, str) else list(ink); l.z = z; l.check = check; l.line = line; l.edge = edge; l.over = []
        l.Z = l.Z * s.k; Zs = nd.gaussian_filter(l.Z, soft); gy, gx = np.gradient(Zs); l.N = np.stack([-gx, -gy, np.ones_like(gx) * .9], -1); l.N /= np.linalg.norm(l.N, axis=-1, keepdims=True)
        l.V = s.shine(l) + tint - np.clip((nd.gaussian_filter(np.where(l.m, l.Z, l.Z[l.m].min() if l.m.any() else 0), deep) - l.Z) * ao, -.08, .3); l.A = np.zeros((s.h, s.w), int); s.layers.append(l); return l
    def shape(s, ink, m, V, z=0, check=.3, line=None, N=(0, 0, 1), edge=True):
        """A flat thing: a mask and how light it is everywhere."""
        l = Layer(); l.m = m.copy(); l.Z = np.zeros((s.h, s.w)); l.ink = ramp(ink) if isinstance(ink, str) else list(ink); l.z = z; l.check = check; l.line = line; l.edge = edge; l.over = []; l.N = np.broadcast_to(np.array(N, float), (s.h, s.w, 3)).copy(); l.V = np.broadcast_to(V, (s.h, s.w)).astype(float).copy(); s.layers.append(l); return l
    def shine(s, l):
        if s.point is None: v = (l.N @ s.L) * .5 + .5
        else:
            x, y, zz, far, amb = s.point; d = np.stack([x - s.X, y - s.Y, zz - l.Z], -1); r = np.linalg.norm(d, axis=-1); v = np.clip((l.N * d).sum(-1) / (r + 1e-6), 0, 1) * np.clip(1.25 - r / far, 0, 1) * .95 + amb * ((l.N @ s.L) * .5 + .5)
        return np.clip(v, 0, 1) ** 1.15
    # ---- what they're made of
    def fur(s, l, flow, length=8, every=5., wide=2.2, seed=3, amount=.2, where=None, out=True, curl=0.):
        """Clumps, laid like tiles from the tail end of the flow to its start: a dark notch under each, a light edge on the lit side, a pointed tip.
           flow: (dx, dy) or a function of x, y."""
        g = np.random.default_rng(seed); f = flow if callable(flow) else (lambda x, y: flow); pts = []; ys, xs = np.where(l.m)
        if not len(ys): return l
        for gy in np.arange(ys.min(), ys.max() + 1, every * .8):
            for gx in np.arange(xs.min(), xs.max() + 1, every): 
                x = gx + g.random() * every; y = gy + g.random() * every * .8
                if 0 <= int(y) < s.h and 0 <= int(x) < s.w and l.m[int(y), int(x)] and (where is None or where[int(y), int(x)]): dx, dy = f(x / s.k - s.ox, y / s.k - s.oy); n = np.hypot(dx, dy) + 1e-6; pts.append((x, y, dx / n, dy / n))
        pts.sort(key=lambda p: -(p[0] * p[2] + p[1] * p[3])); V0 = nd.gaussian_filter(l.V, 1.2); V = l.V; m0 = l.m.copy()
        for x, y, dx, dy in pts:
            L = length * (.7 + .6 * g.random()); w = wide * (.75 + .5 * g.random()); v = V0[int(y), int(x)] + (g.random() - .5) * amount * .5; c = (g.random() - .5) * curl; x0, x1 = int(max(0, x - L - 3)), int(min(s.w, x + L + 4)); y0, y1 = int(max(0, y - L - 3)), int(min(s.h, y + L + 4)); X, Y = s.X0[y0:y1, x0:x1] - x, s.Y0[y0:y1, x0:x1] - y
            u = X * dx + Y * dy; t = -X * dy + Y * dx - c * u * u / L; k = u / L; r = w * np.clip(1.15 - k, 0, 1) ** .8 * (k > -.25); on = (np.abs(t) < r) & (u < L) & (u > -w * .8)
            lit = (-t * dy * -1) ; side = t * (dx * s.L[1] - dy * s.L[0]); tone = v + amount * np.where(side > r * .25, .55, np.where(side < -r * .45, -.6, 0)) + amount * .35 * np.clip(k, 0, 1)
            shade = (np.abs(t) < r + 1.0) & (u < L + 1.3) & (u > L * .35) & ~on; a = V[y0:y1, x0:x1]; mm = l.m[y0:y1, x0:x1]; a[shade & mm] -= amount * .62; keep = on if out else on & mm; a[keep] = tone[keep]
            if out: ok = keep & (nd.binary_dilation(m0[y0:y1, x0:x1], iterations=max(1, int(length * .4)))); mm |= ok
        return l
    def stone(s, l, size=11, mix=.5, seed=2, rough=.10, chips=.5, where=None):
        """Hewn: planes that each catch the light their own way, with a bright edge up and to the left of some and a dark one under."""
        g = np.random.default_rng(seed); n = max(3, int(s.w * s.h / size ** 2)); P = np.stack([g.random(n) * s.w, g.random(n) * s.h], 1); jig = np.stack([noise(s.h, s.w, 5, seed + 1), noise(s.h, s.w, 5, seed + 2)], -1) * 6
        from scipy.spatial import cKDTree
        c = cKDTree(P).query(np.stack([s.X0, s.Y0], -1) + jig)[1]; w = l.m if where is None else l.m & where; flat = nd.mean(l.V, np.where(w, c + 1, 0), np.arange(1, n + 1)); flat = np.nan_to_num(flat) + (g.random(n) - .5) * rough * 1.6; V = l.V * (1 - mix) + flat[c] * mix
        up = (np.roll(c, 1, 0) != c) | (np.roll(c, 1, 1) != c); dn = (np.roll(c, -1, 0) != c) | (np.roll(c, -1, 1) != c); some = g.random(n)[c] < chips; V = V + np.where(up & some, .10, 0) - np.where(dn & some, .13, 0); l.V = np.where(w, V, l.V); return l
    def pits(s, l, n=30, seed=4, deep=.25, where=None):
        g = np.random.default_rng(seed); w = l.m if where is None else l.m & where; ys, xs = np.where(nd.binary_erosion(w, iterations=2))
        for i in g.integers(0, max(1, len(ys)), n if len(ys) else 0):
            y, x = ys[i], xs[i]; q = g.integers(2, 4); l.V[y:y + 1 + (q > 2), x:x + q] -= deep; l.V[min(s.h - 1, y + 1 + (q > 2)), x:x + q] += deep * .55
        return l
    def crack(s, l, pts, wide=1, dark=.45, light=.16, seed=1, jag=1.6, forks=2):
        """Down through the points, uneven, with a lit lip on the far side."""
        g = np.random.default_rng(seed); P = bez([((x + s.ox) * s.k, (y + s.oy) * s.k) for x, y, *_ in pts], 5); path = []
        for (x0, y0, *_), (x1, y1, *_) in zip(P, P[1:]):
            n = max(1, int(np.hypot(x1 - x0, y1 - y0)))
            for i in range(n): path.append((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n))
        off = np.cumsum((g.random(len(path)) - .5) * jag); off -= np.linspace(off[0] if len(off) else 0, off[-1] if len(off) else 0, len(off)); N = len(path)
        for i, (x, y) in enumerate(path):
            w = wide * (1.2 - i / N) if wide > 1 else 1; a, b = int(round(x + off[i])), int(round(y))
            for k in range(max(1, int(round(w)))):
                if 0 <= b < s.h and 0 <= a + k < s.w and l.m[b, a + k]: l.V[b, a + k] = min(l.V[b, a + k], .28) - dark * .5
            e = a + max(1, int(round(w)))
            if 0 <= b < s.h and 0 <= e < s.w and l.m[b, e] and i % 5: l.V[b, e] += light
        for f in range(forks):
            i = int(N * (.25 + .5 * g.random()))
            if N > 8: x, y = path[i]; x += off[i]; a = g.choice((-1, 1)); un = lambda u, v: (u / s.k - s.ox, v / s.k - s.oy); s.crack(l, [un(x, y), un(x + a * (3 + 5 * g.random()), y + 3 + 5 * g.random())], 1, dark * .8, light * .7, seed + 7 + f, 1., 0)
        return l
    def bands(s, l, f, amount=.2, where=None):
        """Lighter and darker by a function of x and y (-1 to 1)."""
        w = l.m if where is None else l.m & where; l.V = np.where(w, l.V + amount * f(s.X, s.Y), l.V); return l
    def paint(s, l, ink, m, shift=0.):
        """Other colours on the same form (worn paint, a pattern): the light stays."""
        l.over.append((ramp(ink) if isinstance(ink, str) else list(ink), m & True, shift)); return l
    def grain(s, l, seed=5, amount=.12, k=4): l.V = l.V + (noise(s.h, s.w, k, seed) - .5) * amount; return l
    def shadow(s, l, on, dx=3, dy=4, v=.16):
        """l throws a shadow on another layer."""
        m = nd.shift(l.m.astype(np.uint8), (dy, dx), order=0) > 0; on.V = np.where(m & on.m, on.V - v, on.V); return l
    def draw(s, l):
        o = np.zeros((s.h, s.w, 4), np.uint8); b = (np.tile(BAYER, (s.h // 4 + 1, s.w // 4 + 1))[:s.h, :s.w] + .5) / 16 - .5
        def tone(ink, V): K = len(ink); t = np.clip(np.floor(np.clip(V, 0, .999) * K + b * l.check), 0, K - 1).astype(int); return np.array([hexc(c) for c in ink], np.uint8)[t]
        o[l.m] = tone(l.ink, l.V)[l.m]
        for ink, m, sh in l.over: q = m & l.m; o[q] = tone(ink, l.V + sh)[q]
        if l.edge: # the line round it: its own darkest, let go where the light falls full on it
            e = l.m & ~nd.binary_erosion(l.m, border_value=0); dark = np.array(hexc(l.line or l.ink[0]), np.uint8); up = np.zeros_like(e); up |= (~np.pad(l.m, 1)[:-2, 1:-1]) & l.m; up |= (~np.pad(l.m, 1)[1:-1, :-2]) & l.m; soft = up & (l.V > .8); o[e & ~soft] = dark
        return o
    def only(s, *layers):
        """Just these parts, on the same canvas, for something that moves by itself."""
        o = np.zeros((s.h, s.w, 4), np.uint8)
        for l in sorted(layers, key=lambda l: l.z): q = s.draw(l); m = q[..., 3] > 0; o[m] = q[m]
        return solo(o)
    def done(s, out='17131c', sep=True):
        """All of it, back to front, with a thin dark line round the whole and between the parts."""
        o = np.zeros((s.h, s.w, 4), np.uint8)
        for l in sorted(s.layers, key=lambda l: l.z): q = s.draw(l); m = q[..., 3] > 0; o[m] = q[m]
        return o
def text(o, x, y, rows, ink):
    """Dots by hand: rows of letters, a space is nothing."""
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c in ink and 0 <= y + j < o.shape[0] and 0 <= x + i < o.shape[1]: o[y + j, x + i] = (0, 0, 0, 0) if ink[c] is None else hexc(ink[c])
    return o
def ember(o, x, y, r, cols=('fff4b0', 'f4e2ae', 'ccd4a0', 'a4ba7a'), v=1., on=True):
    """A soft light inside something (on) or in the air round it (not on), in the check."""
    H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; d = np.hypot(X - x, Y - y) / r / max(v, .05); q = o.copy(); w = (o[..., 3] > 0) == on; n = len(cols)
    for i, c in list(enumerate(cols))[::-1]: q[w & (d + (b - .5) * .55 < (i + 1) / n * 1.05 - .12)] = hexc(c)
    return q
def solo(o, times=2):
    """No dot by itself, and no hair of one dot sticking out."""
    from dress import clear
    o = clear(o, times); m = o[..., 3] > 0; n = nd.convolve(m.astype(int), np.ones((3, 3)), mode='constant') - 1; o[m & (n < 2)] = 0; return o
