"""Round two of the title: the parts it's drawn with. One dot size for everything (2 css pixels on a phone and on a wide window), and one way to shade: whole areas of a regular ordered pattern."""
import os
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as Pch
W, H = 640, 422
Y, X = np.mgrid[:H, :W]
B4 = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16
TH = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W]
hx = lambda s: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], float)
def tidy(j, m, least=6):
    """A patch smaller than a few dots goes to what's round it."""
    j = np.where(m, j, -99); out = j.copy()
    for t in np.unique(j[m]):
        l, n = nd.label(j == t); s = nd.sum(j == t, l, np.arange(n + 1)); bad = (s[l] < least) & (l > 0)
        if bad.any():
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(out, (dy, dx), (0, 1)); g = bad & (q > -99) & (q != t); out[g] = q[g]; bad &= ~g
    return np.where(m, out, 0)
def dots(v, m=None, n=8, wide=1., soft=0, least=0):
    """v counts tones (2.5: halfway from the third to the fourth). Between two tones lie n steps of one regular pattern, nothing in between, so no dot is ever alone. wide: how much of the way is pattern, the rest is flat."""
    f = v - np.floor(v); q = np.floor(v) * n + np.round(np.clip((f - .5) / wide + .5, 0, 1) * n)
    if soft: q = nd.median_filter(q, soft)
    if least: q = tidy(q, np.ones_like(q, bool) if m is None else m, least)
    b = np.floor(q / n); return (b + ((q - b * n) / n > TH)).astype(int)
def paint(o, m, cols, v, **k): j = dots(v, m, **k).clip(0, len(cols) - 1); o[m] = cols[j[m]]
def lobes(L, light, sq=1.):
    """A heap of round lumps from the front: which is in front at each dot, how lit it is there (-1 to 1)."""
    Z = np.full((H, W), -1e9); I = np.zeros((H, W), int); S = np.zeros((H, W)); l = np.array(light, float); l /= np.linalg.norm(l)
    for i, (cx, cy, r, z) in enumerate(L, 1):
        x0, x1, y0, y1 = max(0, int(cx - r - 1)), min(W, int(cx + r + 2)), max(0, int(cy - r - 1)), min(H, int(cy + r + 2))
        if x0 >= x1 or y0 >= y1: continue
        s = np.s_[y0:y1, x0:x1]; u, w = (X[s] - cx) / r, (Y[s] - cy) / (r * sq); q = 1 - u * u - w * w; h = np.sqrt(np.maximum(q, 0)); zz = z + h * r * .8; k = (q > 0) & (zz > Z[s])
        Z[s][k] = zz[k]; I[s][k] = i; S[s][k] = (u * l[0] + w * l[1] + h * l[2])[k]
    return I, S
def crest(*p): p = np.array(p, float); return Pch(p[:, 0], p[:, 1], extrapolate=True)(np.arange(W))
def wob(seed, *w): r = np.random.default_rng(seed); return sum(a * np.sin(np.arange(W) / b * 6.28 + r.uniform(0, 6.28)) for a, b in w)
# ---------------------------------------------------------------- clouds
def heap(cx, foot, w, h, seed, n=10, lean=0., small=16):
    """A towering cloud in two goes: a few great balls piled up, then small ones budding all over their lit sides, like a cauliflower."""
    r = np.random.default_rng(seed); A, L = [], []
    for i in range(n):
        t = (i + .3) / n; wide = w * .5 * ((1 - t) ** .8 * .82 + .05); q = (w * .17 + h * .10) * (1.1 - .45 * t) * r.uniform(.85, 1.15); a = (-1) ** i * r.uniform(.25, 1.); y = foot - q * .4 - t * h * .78; A.append((cx + a * wide + lean * t * h, y, q, y * .9))
    for x, y, q, z in A:
        for j in range(small): a = r.uniform(-3.7, .55); d = r.uniform(.2, 1.) ** .7 * .95; p = q * r.uniform(.24, .42); L.append((x + np.cos(a) * d * q, y + np.sin(a) * d * q, max(3, p), z + q * .8 + np.sin(a) * d * q * .9))
    return A, L
def cloud(o, L, cols, light, foot=None, belly=(0, 1, 0.), base=2.4, gain=2.1, see=None, wide=.75, bud=.6, add=None, silver=0.):
    """Lumps in tones, the pattern carrying each step from lit crown to shaded belly. belly: (from row, to row, how many tones darker)."""
    A, L = L if isinstance(L, tuple) else (L, L); Ib, Sb = lobes(A, light); I, S = lobes(list(A) + list(L), light); k = I > 0; far, (yy, xx) = nd.distance_transform_edt(Ib == 0, return_indices=True); Sb = nd.gaussian_filter(Sb[yy, xx], 2.5)
    if foot is not None: k &= Y <= foot + np.round(1.2 * np.sin(X / 7.))
    if see is not None: k &= see
    v = base + gain * ((1 - bud) * Sb + bud * S) - np.clip((Y - belly[0]) / max(1, belly[1] - belly[0]), 0, 1) * belly[2]
    if add is not None: v = v + add
    if silver: v = v + silver * np.clip(1 - nd.distance_transform_edt(k | (Y > 300)) / 8., 0, 1)
    paint(o, k, cols, np.clip(v, 0, len(cols) - 1.01), n=4, wide=wide, soft=5, least=9); return k
def whirl(o, cx, cy, r0, r1, sq, cols, arms=4, wind=6.5, turn=0., base=1.1, gain=2.9, light=(-1., -.4), side=.5, seed=0, see=None, fill=1., torn=.5, puff=.30, eye=.3):
    """Cloud wound round a point, seen from below: every arm has a bright front of small puffs and falls away dark behind it. An eye is left open in the middle. fill under 1 leaves sky between the arms."""
    dx, dy = X - cx, (Y - cy) / sq; R = np.sqrt(dx * dx + dy * dy) + 1e-3; a = np.arctan2(dy, dx) - turn * 6.283 / arms; lr = np.log(R / r0); p = arms * a - wind * lr; r = np.random.default_rng(seed); l = wind * a + arms * lr      # p: across an arm, l: along it
    P = lambda f, g: 1 - np.abs(np.sin(arms * np.round(f / arms) * a * .5 + g * lr + r.uniform(0, 6.28))); w = puff * (P(14, 9.) + .6 * P(26, -13.) + .4 * P(44, 21.)) * (.3 + .7 * np.abs(dy) / R) + .3 * np.sin(arms * a + 2 * lr)
    s = ((p + w * 2.2) / 6.283) % 1; tip = r1 * (1 - torn * s ** .8); k = (R > r0 * (1 + eye * s + .1 * w)) & (R < tip * (1 + .10 * w)); q = np.clip((R / r1 - .45) / .55, 0, 1); k &= s < fill * (1 - .35 * q) + (1 - q) * .0 + (fill >= 1)
    if see is not None: k &= see
    k = nd.binary_opening(nd.binary_closing(k, np.ones((2, 3))), np.ones((3, 4))); n_, c_ = nd.label(k); k &= nd.sum(k, n_, np.arange(c_ + 1))[n_] > 60
    b = np.arctan2(dy, dx); lit = np.cos(b) * light[0] + np.sin(b) * light[1]; u = np.clip(s / min(1, fill), 0, 1); v = base + gain * (1 - u) ** 1.5 + side * lit
    paint(o, k, cols, np.clip(v, 0, len(cols) - 1.01), n=4, wide=.85, soft=3, least=9); return k
def halo(o, x, y, r, col, see=None):
    """A cold light in the air: rings of pattern, thick close in."""
    k = np.round(np.clip(.85 - np.hypot(X - x, Y - y) / r, 0, .5) * 8) / 8 > TH
    if see is not None: k &= see
    o[k] = col
def warm(o, cx, cy, rx, ry, pairs, see=None):
    """Lamplight on the ground: inside a ring every colour goes to its warm fellow, the pattern thinning outwards."""
    d = np.sqrt(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2); k = np.round(np.clip(1.5 - 1.5 * d, 0, 1) * 4) / 4 > TH
    if see is not None: k &= see
    a = np.argwhere(k); f = o[k]; g = f.copy()
    for cold, hot in pairs:
        for c, h in zip(cold, hot): g[(f == c).all(-1)] = h
    o[a[:, 0], a[:, 1]] = g
def streak(o, x0, x1, y, th, cols, seed, lit=1, see=None, bend=0., gap=.35):
    """A long torn streak: slivers over each other, thin at both ends, lit along one edge (lit 1: from below, -1: from above)."""
    r = np.random.default_rng(seed); n = 3 + int((x1 - x0) / 60); D = np.full((H, W), -9.); xs = np.arange(W); K = np.zeros((H, W), bool)
    for i in range(n):
        a = r.uniform(x0, x0 + (x1 - x0) * .55); b = min(x1, a + (x1 - x0) * r.uniform(.3, .6)); u = np.clip((xs - a) / (b - a), 0, 1); t = th * r.uniform(.5, 1.) * np.sin(u * np.pi) ** .7 * (1 + .25 * np.sin(xs / r.uniform(4, 9) + i)); c = y + r.uniform(-1, 1) * th * .8 + bend * ((xs - (x0 + x1) / 2) / (x1 - x0) * 2) ** 2; up, dn = np.round(c - t * .55), np.round(c + t * .45)
        m = (Y >= up) & (Y <= dn) & (u > 0) & (u < 1) & (t > .6); q = np.where(lit > 0, (Y - up) / np.maximum(1, dn - up), (dn - Y) / np.maximum(1, dn - up)); D = np.where(m, q, D); K |= m
    if see is not None: K &= see
    paint(o, K, cols, np.clip(D * (len(cols) - 1), 0, len(cols) - 1.01), n=4, wide=.8, least=4); return K
# ---------------------------------------------------------------- the tower
def drum(o, m, cx, r, y0, y1, cols, v, lx=-1., seed=0, brick=(5, 7), curve=.16, line=.9, wide=.9):
    """A round wall from row y0 to y1: cx and r are its middle and half width at each row. Tones go round it in the pattern, bricks bend with it."""
    y0, y1 = int(y0), int(y1); ys = np.arange(H); c = np.round(np.broadcast_to(cx(ys) if callable(cx) else cx, H)).astype(float)[:, None]; R = np.broadcast_to(r(ys) if callable(r) else r, H)[:, None]; u = (X - c) / np.maximum(R, .5); k = (np.abs(X - c) <= np.round(R)) & (Y >= y0) & (Y <= y1); u = np.clip(u, -.999, .999)
    a = np.arcsin(u); row = Y - y0 + np.round((1 - np.cos(a)) * R * curve); br = np.floor(row / brick[0]); j = (row % brick[0] == brick[0] - 1); s = (a * R + br * brick[1] * .5 + 100 * brick[1]); w = np.floor(s / brick[1]); e = np.floor((a * R + 1. + br * brick[1] * .5 + 100 * brick[1]) / brick[1]) != w
    val = v[0] + v[1] * np.cos(a - lx * .95); g = dots(np.clip(val, 0, len(cols) - 1.01), n=4, wide=wide); nz = np.modf(np.abs(np.sin((br * 12.9898 + w * 78.233 + seed)) * 43758.5453))[0]; g = g + (nz > .9) - (nz < .10); mort = (j | e) & (np.abs(u) < .93); g = np.where(mort, np.round(val - line), g)
    o[k] = cols[g.clip(0, len(cols) - 1).astype(int)][k]; m |= k; return k
def cone(o, m, x0, y0, half, x1, y1, cols, v, lx=-1., bend=0., flare=1.25, rows=4, wide=.9):
    """A steep roof whose point has wandered off: from its eaves (middle x0, row y0) up to its tip (x1, y1)."""
    t = np.clip((y0 - np.arange(H)) / max(1, y0 - y1), 0, 1)[:, None]; c = np.round(x0 + (x1 - x0) * t ** 1.5 + bend * np.sin(t * np.pi)); R = half * (1 - t) ** flare + .3; k = (np.abs(X - c) <= np.round(R)) & (Y <= y0) & (Y >= y1); u = np.clip((X - c) / np.maximum(R, .6), -.999, .999); a = np.arcsin(u); val = v[0] + v[1] * np.cos(a - lx * .95); g = dots(np.clip(val, 0, len(cols) - 1.01), n=4, wide=wide); row = (y0 - Y + np.round((1 - np.cos(a)) * -R * .2)); g = np.where((row % rows == 0) & (R > 2.5), g - 1, g); o[k] = cols[g.clip(0, len(cols) - 1)][k]; m |= k; return k
def slit(o, x, y, w, h, dark, trim=None, lit=None):
    x, y = int(round(x)), int(round(y))
    if trim is not None: o[y - 1:y + h + 1, x - 1:x + w + 1] = trim
    o[y:y + h, x:x + w] = dark if lit is None else lit; 
    if w > 2: o[y, x] = o[y, x + w - 1] = trim if trim is not None else dark
# ---------------------------------------------------------------- land
def land(o, c, cols, v, cx=None, **k):
    """What's under a crest line, in one sweep of pattern. v: a tone for every dot."""
    m = Y >= np.round(c)[None]; paint(o, m, cols, np.clip(v, 0, len(cols) - 1.01), **k); return m
def road(o, pts, m, cols, v, edge=True, seed=2):
    p = np.array(pts, float); t = np.arange(len(p)); u = np.linspace(0, len(p) - 1, 1400); x, y, w = (Pch(t, p[:, i])(u) for i in range(3)); k = np.zeros((H, W), bool); far = np.zeros((H, W))
    for a, b, c in zip(x, y, w):
        x0, x1, y0, y1 = int(max(0, a - c - 2)), int(min(W, a + c + 3)), int(max(0, b - c * .4 - 2)), int(min(H, b + c * .4 + 3)); s = np.s_[y0:y1, x0:x1]
        if x0 >= x1 or y0 >= y1: continue
        q = ((X[s] - a) / max(c, .5)) ** 2 + ((Y[s] - b) / max(c * .3, .5)) ** 2 <= 1; k[s] |= q; far[s][q] = c
    k &= m; vv = v(far) if callable(v) else np.full((H, W), float(v)); paint(o, k, cols, np.clip(vv, 0, len(cols) - 1.01), n=4)
    if edge: up = k & ~np.roll(k, 1, 0) & (far > 2.5); o[up] = cols[np.clip(vv[up] - 1, 0, 9).astype(int)]
    return k, far
def tree(o, x, foot, h, seed, cols, bark, light, wide=.62, base=1.9):
    r = np.random.default_rng(seed); n = 7 if h < 18 else 14 if h < 34 else 26; cy = foot - h * .62; L = []
    for i in range(n): a = r.uniform(0, 6.28); q = r.uniform(.2, 1) ** .6; L.append((x + np.cos(a) * h * wide * .42 * q, cy + np.sin(a) * h * .25 * q, max(2.5, h * (.24 if n < 10 else .19 if n < 20 else .15) * r.uniform(.8, 1.2)), r.uniform(-2, 2) + np.sin(a) * 3))
    w = max(1, int(h * .07)); o[int(cy):int(foot) + 1, int(x) - w // 2:int(x) - w // 2 + w] = bark[0]; o[int(cy):int(foot) + 1, int(x) - w // 2] = bark[1]
    I, S = lobes(L, light, .92); k = I > 0; v = base + 2.2 * S - np.clip((Y - cy) / (h * .36), -.5, 1) * .9; paint(o, k, cols, np.clip(v, 0, len(cols) - 1.01), n=4, wide=.8, soft=3, least=5); return k
def dead(o, x, foot, h, seed, col, lit=None, lean=0.):
    """A bare tree: a bent trunk that forks and forks, arms reaching up and away from the light, all one dark shape."""
    r = np.random.default_rng(seed); m = np.zeros((H, W), bool)
    def arm(x, y, a, l, w, d):
        l = max(3, l); turn = r.uniform(-.7, .7) / l
        for i in range(int(l)):
            a += turn + r.normal(0, .05); x += np.cos(a); y += np.sin(a); q = max(1, int(round(w * (1 - .45 * i / l)))); yy, xx = int(round(y)), int(round(x))
            if 0 <= yy < H and 0 <= xx < W - q: m[yy, xx:xx + q] = 1
            if d and i == int(l * .62): arm(x, y, a + r.choice([-1, 1]) * r.uniform(.7, 1.1), l * .6, max(1, w * .55), d - 1)
        if d: arm(x, y, a + r.uniform(.35, .7), l * .68, max(1, w * .6), d - 1); arm(x, y, a - r.uniform(.35, .7), l * .62, max(1, w * .6), d - 1)
    arm(x, foot, -np.pi / 2 + lean, h * .42, max(2, h * .1), 2); o[m] = col
    if lit is not None: e = m & ~np.roll(m, 1, 1) & np.roll(m, -1, 1) & np.roll(m, -2, 1); o[e] = lit
    return m
def mist(o, L, col, see=None, top=3.):
    """Mist lying in banks: thin pattern at its edge, solid in the middle. L: (middle, row, half width, half height)."""
    d = np.zeros((H, W))
    for cx, cy, a, b in L: d = np.maximum(d, 1 - ((X - cx) / a) ** 2 - ((Y - cy - np.round(1.2 * np.sin(X / 13. + cx))) / b) ** 2)
    g = np.round(np.clip(d * top, 0, 1) * 4) / 4; k = g > TH
    if see is not None: k &= see
    o[k] = col; return k
CROW = {k: np.array([[c == '#' for c in r] for r in v.split()]) for k, v in dict(up='#.....# ##...## .##.##. ..###.. ...#...', mid='....... ##...## .#####. ..###.. .......', dn='....... ..###.. .#####. ##...## #.....#', s_up='#...# .#.#. ..#..', s_mid='..... ##.## ..#..', s_dn='..#.. .#.#. #...#').items()}
def crow(o, x, y, k, col): s = CROW[k]; h, w = s.shape; x, y = int(round(x)), int(round(y)); (0 <= y < H - h and 0 <= x < W - w) and o[y:y + h, x:x + w].__setitem__(s, col)
