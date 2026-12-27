"""The ground of the map, made by rule: a family of close tones, long ripples, a worn road, and the small litter that keeps two squares from looking alike.
Every painter takes and gives uint8 (h, w, 3) at one dot to one dot; masks are bool (h, w). A place hands in its own tones (see desert_ground.py)."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.uint8)
ramp = lambda s: np.array([rgb(c) for c in s.split()])
def hills(h, w, cell, seed, cellx=None):
    """Smooth hills, -1 to 1."""
    cx = cellx or cell; r = np.random.default_rng(seed); g = r.uniform(-1, 1, (int(h / cell) + 5, int(w / cx) + 5)); Y, X = np.mgrid[:h, :w]; return nd.map_coordinates(g, [Y / cell + 1.5, X / cx + 1.5], order=3) * 1.35
def slant(h, w, long, across, seed, angle):
    """Hills stretched along a direction (degrees, rising to the right)."""
    a = np.deg2rad(angle); Y, X = np.mgrid[:h, :w]; u = X * np.cos(a) - Y * np.sin(a); v = X * np.sin(a) + Y * np.cos(a); r = np.random.default_rng(seed); g = r.uniform(-1, 1, (int((h + w) / across) + 8, int((h + w) / long) + 8)); return nd.map_coordinates(g, [v / across + 2, (u + h) / long + 2], order=3) * 1.35, u, v
def tidy(t, least=5):
    """Clean clusters: a patch of a tone smaller than `least` dots goes to what lies round it."""
    for _ in range(2):
        out = t.copy()
        for k in np.unique(t):
            l, n = nd.label(t == k)
            if not n: continue
            s = nd.sum(np.ones_like(t), l, range(1, n + 1)); small = np.isin(l, 1 + np.where(s < least)[0])
            if small.any(): i = nd.distance_transform_edt(small, return_distances=False, return_indices=True); out[small] = t[i[0], i[1]][small]
        t = out
    return t
def ripples(h, w, seed, angle=24, gap=27, long=120, amount=.0, lit=.55):
    """Wind ripples as numbers: below 0 in a shaded trough, above 0 on a lit crest. They swell, thin out to points and stop; amount moves how much ground they take."""
    warp, u, v = slant(h, w, long, 46, seed, angle); fine, _, _ = slant(h, w, 26, 9, seed + 1, angle); env, _, _ = slant(h, w, long * .72, 30, seed + 2, angle); ph = v / gap + warp * .62 + fine * .06; row = np.floor(ph).astype(int); f = ph - row
    q = np.random.default_rng(seed + 3).uniform(-.5, .3, 400)[(row - row.min()) % 400]; e = np.clip(env + .30 + amount + q, 0, 1); trough = np.clip(1 - f / (.16 + .52 * e), 0, 1) * (e > .06) * np.clip(e * 1.5, 0, 1); crest = np.clip((f - (1 - .22 * e)) / .22, 0, 1) * (e > .25) * lit
    return crest - trough
def lay(g, m, c): g[m & np.ones(g.shape[:2], bool)] = c; return g
def check(h, w): return np.indices((h, w)).sum(0) % 2 == 0
def line(h, w, pts, wide=1): i = Image.new('1', (w, h)); ImageDraw.Draw(i).line([(float(x), float(y)) for x, y in pts], fill=1, width=int(wide)); return np.array(i)
def curve(pts, step=1.):
    """A smooth way through the points (x, y)."""
    P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1:i + 3]; n = max(2, int(np.hypot(*(p2 - p1)) / step)); t = np.linspace(0, 1, n, endpoint=False)[:, None]; out.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return np.vstack(out + [P[-2:-1]])
def way(h, w, pts, wide=50, seed=0, vary=.18):
    """Where a road runs. Gives (how far inside its edge, in dots: above 0 is road; how far along; which side: -1 to 1)."""
    C = curve(pts); r = np.random.default_rng(seed); L = np.arange(len(C)); half = wide / 2 * (1 + vary * np.interp(L, np.linspace(0, len(C), max(4, len(C) // 90)), r.uniform(-1, 1, max(4, len(C) // 90)))); D = np.full((h, w), 1e9); K = np.zeros((h, w), int)
    from scipy.spatial import cKDTree
    Y, X = np.mgrid[:h, :w]; d, k = cKDTree(C).query(np.stack([X.ravel(), Y.ravel()], 1)); d, k = d.reshape(h, w), k.reshape(h, w); T = np.gradient(C, axis=0); side = np.sign((X - C[k, 0]) * T[k, 1] - (Y - C[k, 1]) * T[k, 0]); return half[k] - d, k, side * d / half[k]
def rag(d, seed, big=3.4, small=1.6):
    """Wears an edge: broad bites, small notches, and now and then a square one."""
    h, w = d.shape; return d + hills(h, w, 13, seed) * big + hills(h, w, 4.5, seed + 1) * small + np.round(hills(h, w, 7, seed + 2)) * 1.1
def lip(g, m, tones, seed=0, deep=.35):
    """The step down into worn ground: a dark broken line where the edge faces the light's far side (top and left), a faint one where it faces us, crumbs beside it. tones: (dark, middle, light)."""
    h, w = m.shape; up = m & ~np.roll(m, 1, 0); lf = m & ~np.roll(m, 1, 1); dn = m & ~np.roll(m, -1, 0); rt = m & ~np.roll(m, -1, 1); up[0] = dn[-1] = False; lf[:, 0] = rt[:, -1] = False; b = hills(h, w, 6, seed + 5); b2 = hills(h, w, 10, seed + 6)
    e = up | lf; g[(np.roll(up, 1, 0) | np.roll(lf, 1, 1)) & m] = tones[1]; g[e] = tones[1]; g[e & (b > -.45)] = tones[0]; th = np.roll(e & (b2 > .15), 1, 0) & m; g[th] = tones[0]
    o = (dn | rt) & ~e; g[o & (b > -.2)] = tones[1]; g[o & (b2 > .35)] = tones[0]; out = (np.roll(dn, 1, 0) | np.roll(rt, 1, 1)) & ~m; g[out] = tones[2]; return g
def stamp(g, rows, x, y, pal, flip=False):
    """Puts a small drawing down: rows of letters, a dot each, '.' is nothing. x, y: its lower left dot."""
    h, w = g.shape[:2]; n = len(rows)
    for j, r in enumerate(rows):
        for i, c in enumerate(r[::-1] if flip else r):
            yy, xx = int(y) - n + 1 + j, int(x) + i
            if c != '.' and 0 <= yy < h and 0 <= xx < w: g[yy, xx] = pal[c]
def pebble(g, x, y, w, k, seed=0, ground=None, fall=(1, 1)):
    """One stone, lit from the upper left: k is dark to light, 5 tones. ground: the tone of its shadow."""
    r = np.random.default_rng(seed); H, W = g.shape[:2]; hh = max(3, int(round(w * r.uniform(.62, .82)))); Y, X = np.mgrid[:hh + 3, :w + 5]; cx, cy = (w - 1) / 2 + 1, (hh - 1) / 2 + 1; an = np.arctan2(Y - cy, X - cx); wob = 1 + .06 * np.sin(an * 2 + r.uniform(0, 6)) + .05 * np.sin(an * 3 + r.uniform(0, 6)); R = np.hypot((X - cx) / (w / 2), (Y - cy) / (hh / 2)) / wob; m = R <= 1.02
    t = np.full(m.shape, 2); s = (X - cx) / w + (Y - cy) / hh * 1.2; t[s < .10] = 3; t[(s < -.30) & (w > 4)] = 4; t[s > .42] = 1; e = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); low = e & (s > .12); t[low] = 0
    if w > 7: t[e & ~low] = 1
    sh = np.roll(m, fall, (0, 1)) & ~m
    if ground is not None: sh |= np.roll(m, (1, 2), (0, 1)) & ~m
    for q, c in ((sh, None), (m, 1)):
        for yy, xx in zip(*np.where(q)):
            a, b = int(y) - hh + yy, int(x) + xx - 1
            if 0 <= a < H and 0 <= b < W: g[a, b] = (ground if ground is not None else g[a, b]) if c is None else k[t[yy, xx]]
def grain(t, seed, n=.05, m=None, up=1, down=1):
    """Grit: single dots and pairs a tone up or down, thick in some places and none in others. t: tones."""
    h, w = t.shape; r = np.random.default_rng(seed); p = n * np.clip(hills(h, w, 19, seed) * 1.3 + .75, 0, 2.2); a = r.random((h, w)) < p * .5; b = r.random((h, w)) < p * .5; a |= np.roll(a & (r.random((h, w)) < .55), 1, 1); b |= np.roll(b & (r.random((h, w)) < .45), 1, 1); o = t.copy(); q = np.ones(t.shape, bool) if m is None else m
    o[a & q] = np.maximum(t[a & q] - down, 0); o[b & ~a & q] = np.minimum(t[b & ~a & q] + up, 5); return o
def tuft(g, x, y, w, k, seed=0, ground=None):
    """A clump of dry grass, w dots wide: blades that fan out, dark at the root, lit at the tip, a few going to seed. k: 5 tones. x: its middle, y: its foot."""
    r = np.random.default_rng(seed); H, W = g.shape[:2]; n = int(w * 1.05); high = w * r.uniform(.52, .66); A = np.sort(r.uniform(-1, 1, n)); r.shuffle(A); lay_ = []
    if ground is not None: Y, X = np.mgrid[:H, :W]; g[(np.hypot((X - x - w * .08) / (w * .55), (Y - y) / max(2.2, w * .13)) < 1) & ((X + Y) % 1 == 0)] = ground
    for i, a in enumerate(A):
        l = high * (1 - .42 * abs(a)) * r.uniform(.6, 1.05); bx = x + a * w * .27; tip = bx + a * w * .30 + r.uniform(-1, 1); back = i < n * .4; pts = [(bx + (tip - bx) * s ** 1.6, y - l * s + abs(a) * l * .22 * s * s) for s in np.linspace(0, 1, 9)]; m = line(H, W, pts); ys = np.where(m)[0]
        if not len(ys): continue
        Y = np.mgrid[:H, :W][0]; s = (y - Y) / max(l, 1); c = np.where(s < .22, 0, np.where(s < .45, 1, np.where(s < .72, 2, 3))) - (1 if back else 0) + (1 if a < .1 and not back else 0); c = np.clip(c, 0, 4); g[m] = k[c[m]]
def dent(g, x, y, w, k, seed=0):
    """A shallow hollow the wind left: shade under its upper left edge that fades out, a lit lip below. k: (dark, middle, light)."""
    H, W = g.shape[:2]; Y, X = np.mgrid[:H, :W]; n = hills(H, W, 7, seed); R = np.hypot((X - x) / (w / 2), (Y - y) / (w * .24)) + n * .28; m = R < 1; s = (X - x) / w + (Y - y) / (w * .5); g[m & (s < .18 + n * .3)] = k[1]; u = m & ~np.roll(m, (1, 1), (0, 1)) & (s < 0); g[u] = k[0]; d = np.roll(m, (1, 1), (0, 1)) & ~m & (s > .3); g[d] = k[2]
def crack(g, x, y, k, seed=0, size=14):
    """A split in dry ground: a dark line that forks, its lower lip lit. k: (dark, light)."""
    r = np.random.default_rng(seed); h, w = g.shape[:2]; p = [(x, y)]; d = r.uniform(-.5, .5) + r.choice([0, np.pi]); 
    for _ in range(3): d += r.uniform(-.7, .7); s = size / 3 * r.uniform(.7, 1.3); p.append((p[-1][0] + np.cos(d) * s, p[-1][1] + np.sin(d) * s * .8))
    m = line(h, w, p); q = p[1]; d2 = d + r.choice([-1, 1]) * 1.1; m |= line(h, w, [q, (q[0] + np.cos(d2) * size * .3, q[1] + np.sin(d2) * size * .28)]); u = np.roll(m, 1, 0) & ~m; u[0] = False; g[u] = k[1]; g[m] = k[0]
def spots(area, n, seed, apart=20):
    """n places inside a mask, never close together: list of (x, y)."""
    r = np.random.default_rng(seed); ys, xs = np.where(area); out = []
    if not len(ys): return out
    for _ in range(n * 40):
        i = r.integers(len(ys)); p = (xs[i], ys[i])
        if all((p[0] - a) ** 2 + (p[1] - b) ** 2 > apart ** 2 for a, b in out): out.append(p)
        if len(out) >= n: break
    return out
def shade(g, cast=None, contact=None, cool=(.78, .68, .72), deep=(.60, .49, .53)):
    """Shadows on the ground, one flat step each: cast (what falls beside a thing), contact (right under its foot). Never added up."""
    o = g.astype(float)
    if cast is not None: q = cast & ~(contact if contact is not None else np.zeros_like(cast)); o[q] = o[q] * cool
    if contact is not None: o[contact] = o[contact] * deep
    return np.round(o).astype(np.uint8)
