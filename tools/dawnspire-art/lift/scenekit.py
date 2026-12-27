"""Things for drawing a story picture from nothing, dot by dot at its final size: skies in dithered bands, clouds built of lobes, walls laid stone by stone, slate roofs, round towers, arches, banners, cobbles, leaves, lamps, windows and small people. No picture is ever read in here."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
B4 = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)] + [255], np.uint8)
ramp = lambda s: np.array([hx(c) for c in s.split()])
def pane(w, h): return np.zeros((h, w, 4), np.uint8)
def grid(o): return np.mgrid[:o.shape[0], :o.shape[1]]
def bayer(o): h, w = o.shape[:2]; return np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w]
def rnd(*a):
    """The same number for the same stone every time."""
    v = np.zeros_like(np.asarray(a[0], dtype=float), dtype=np.int64) + 1469598103
    for i, q in enumerate(a): v = (v ^ (np.asarray(q).astype(np.int64) * (73856093 + 2 * i * 19349663))) * 16777619 & 0x7fffffff; v ^= v >> 13
    return (v & 0xffff) / 65536.
def area(o, pts): im = Image.new('1', (o.shape[1], o.shape[0])); ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in pts], 1, 1); return np.array(im)
def line_(o, pts): im = Image.new('1', (o.shape[1], o.shape[0])); ImageDraw.Draw(im).line([(round(x), round(y)) for x, y in pts], 1); return np.array(im)
def oval(o, cx, cy, rx, ry=None): Y, X = grid(o); return ((X - cx) / rx) ** 2 + ((Y - cy) / (ry or rx)) ** 2 <= 1
def box(o, x0, y0, x1, y1): m = np.zeros(o.shape[:2], bool); m[max(0, int(y0)):max(0, int(y1)), max(0, int(x0)):max(0, int(x1))] = True; return m
def fill(o, m, c): o[m] = hx(c) if isinstance(c, str) else c
def edge(m, dx, dy): """The dots of a shape that look out towards (dx, dy)."""; return m & ~np.roll(m, (-dy, -dx), (0, 1))
def over(o, p, x=0, y=0):
    """p on o, by whole dots, cut at the sides."""
    h, w = p.shape[:2]; x, y = int(x), int(y); a, b, c, d = max(0, -y), max(0, -x), min(h, o.shape[0] - y), min(w, o.shape[1] - x)
    if c > a and d > b: q = p[a:c, b:d]; m = q[..., 3] > 0; o[y + a:y + c, x + b:x + d][m] = q[m]
    return o
def step(v, n, b=None, soft=0.):
    """A smooth 0..n-1 made whole; with soft, dots between neighbours only near the change."""
    if b is None: return np.clip(np.round(v), 0, n - 1).astype(int)
    f = np.floor(v); u = np.clip((v - f - .5) / soft + .5, 0, 1); return np.clip(f + (u > b), 0, n - 1).astype(int)

# ---- sky
def sky(o, cols, at, glow=(240, 170), bend=.0006, soft=.85, y1=None):
    """Bands of colour down the sky, bent round where the sun went; between two bands the dots thin out evenly."""
    Y, X = grid(o); y = Y - (np.abs(X - glow[0]) ** 2) * bend * np.clip(Y / glow[1], 0, 1); v = np.interp(y, at, range(len(at))); k = step(v, len(at), bayer(o), soft); m = Y < (y1 or o.shape[0]); o[m] = ramp(cols)[k][m]; return o
def star(o, x, y, c='f0ecff', big=False, dim='8088c0'):
    o[y, x] = hx(c)
    if big:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): o[y + b, x + a] = hx(dim)
def crescent(o, x, y, r, c='fff0c4', lit=(1, .5)): m = oval(o, x, y, r) & ~oval(o, x - lit[0] * r * .62, y - lit[1] * r * .62, r * .92); fill(o, m, c); return o
def cloud(o, lobes, cols, light=(.7, -.7), flat=None, soft=.6):
    """Lobes (x, y, r) from the back to the front, on a flat foot. The mass is one quiet tone that darkens towards the foot; only the side of each lobe that looks at the light has a rim, two dots of bright and a wider one of half light. cols: dark to lit, five of them."""
    R = ramp(cols); Y, X = grid(o); lx, ly = np.array(light) / np.hypot(*light); foot = flat if flat is not None else max(y + r * .4 for _, y, r in lobes); top = min(y - r * .8 for _, y, r in lobes); T = np.full(o.shape[:2], -1.); q = lambda x, y, r, d: ((X - x + lx * d) / r) ** 2 + ((Y - y + ly * d) / (r * .8)) ** 2 <= 1
    for x, y, r in lobes: m = q(x, y, r, 0) & (Y <= foot); T[m] = 2; T[m & ~q(x, y, r, 1 + r * .22)] = 3; T[m & ~q(x, y, r, 1 + r * .07)] = 4
    inside = nd.binary_erosion(T >= 0, np.ones((5, 5))); T[inside & (T == 4)] = 3.2; v = (Y - top) / (foot - top); low = np.clip((v - .62) * 5, 0, 2.); T = np.where(T >= 0, np.maximum(T - low * (T < 4) - (T >= 4) * (v > .86) * 2, 0), -1); m = T >= 0; o[m] = R[step(np.maximum(T, 0), 5, bayer(o), soft)][m]; return o

# ---- stone
def laid(o, m, a, b, tone, R, seed=0, odd=.10, seam=1, crown=.0, fire=None):
    """Stones in courses inside m. a: how far along, counted in stones; b: which course, both one number a dot. tone: 0..n-1 light for every dot; a stone takes one tone from its middle. A seam is a dot wide, a step or so darker than its stone, so a wall in shade stays quiet."""
    j = np.floor(b).astype(int); i = np.floor(a + (j % 2) * .5 + rnd(j, seed) * .3).astype(int); n = len(R); idx = (j * 4099 + i); idx = np.where(m, idx, -10 ** 6); u, inv = np.unique(idx, return_inverse=True); inv = inv.reshape(idx.shape); mid = nd.mean(tone, inv, range(len(u)))[inv]; r = rnd(i, j, seed); t = np.round(mid + np.where(r < odd * .6, -1, 0) + np.where(r > 1 - odd * .4, 1, 0)).astype(int); t = np.clip(t, 0, n - 1)
    up = np.zeros_like(m); up[1:] = idx[1:] != idx[:-1]; lf = np.zeros_like(m); lf[:, 1:] = (idx[:, 1:] != idx[:, :-1]) & (idx[:, :-1] > -10 ** 6); up[1:] &= idx[:-1] > -10 ** 6; s = (up | lf) & m; t = np.where(s, np.clip(t - seam, 0, n - 1), t)
    if crown: top = np.zeros_like(m); top[1:] = up[:-1]; hi = top & m & ~s & (r < crown); t = np.where(hi, np.clip(t + 1, 0, n - 1), t)
    P = R[t]
    if fire is not None: w, R2, up_ = fire; g = nd.mean(w, inv, range(len(u)))[inv] + (r - .5) * .24 > .5; P = np.where(g[..., None], R2[np.clip(t + up_, 0, len(R2) - 1)], P)
    o[m] = P[m]; return o
def wall(o, x0, y0, x1, y1, tone, R, sw=8, sh=5, seed=0, **k):
    """A wall that faces us."""
    Y, X = grid(o); return laid(o, box(o, x0, y0, x1, y1), (X - x0) / sw, (Y - y0) / sh, tone, R, seed, **k)
def slant(o, q, tone, R, nu, nv, seed=0, **k):
    """A wall that goes away from us: q is top left, top right, bottom right, bottom left, with upright sides. Courses run to the vanishing point and stones get narrower with distance."""
    Y, X = grid(o); (ax, ay), (bx, by), (cx, cy), (dx, dy) = q; u = np.clip((X - ax) / (bx - ax), 0, 1); top, bot = ay + (by - ay) * u, dy + (cy - dy) * u; ha, hb = dy - ay, cy - by; along = (u * ha) / (u * ha + (1 - u) * hb) if ha != hb else u; along = u * hb / np.maximum(u * hb + (1 - u) * ha, 1e-6) if False else along; m = area(o, q); return laid(o, m, along * nu, (Y - top) / np.maximum(bot - top, 1) * nv, tone, R, seed, **k)
def round_(X, cx, r): return np.arcsin(np.clip((X - cx) / r, -1, 1))
def barrel(X, cx, r, lit=.9, hi=4.2, lo=.4, rim=0.):
    """Light round a tower: brightest at lit (minus one is the left edge, one the right), darkest the other side, with a little back light on the dark edge."""
    a = round_(X, cx, r); c = np.cos(a - np.arcsin(np.clip(lit, -1, 1))); v = lo + (hi - lo) * np.clip(c, 0, 1) ** 1.5; return v + rim * ((X - cx) * -np.sign(lit) > r * .8)
def tower(o, cx, y0, y1, r, R, lit=.8, hi=4.2, lo=.6, sw=9, sh=5, seed=0, sag=.16, add=None, **k):
    """A round tower: stones narrow towards its sides and the courses bow a little, as seen from below."""
    Y, X = grid(o); m = box(o, cx - r, y0, cx + r + 1, y1); a = round_(X, cx, r + .5); T = barrel(X, cx, r + .5, lit, hi, lo); T = T + (add if add is not None else 0); return laid(o, m, a * r / sw + 100, (Y - y0 + (np.cos(a)) * sag * r) / sh, T, R, seed, **k)
def crown(o, cx, y, r, R, lit=.8, n=5, h=5, drop=5, hi=4.6, lo=1.):
    """What a tower wears on top: a ring that stands out, on a row of little brackets, with teeth."""
    Y, X = grid(o); T = barrel(X, cx, r + .5, lit, hi, lo); t = step(T, len(R)); m = box(o, cx - r, y, cx + r + 1, y + drop); o[m] = R[t][m]; e = box(o, cx - r, y, cx + r + 1, y + 1); o[e] = R[np.clip(t + 1, 0, len(R) - 1)][e]; e = box(o, cx - r, y + drop - 1, cx + r + 1, y + drop); o[e] = R[np.clip(t - 1, 0, len(R) - 1)][e]
    a = round_(X, cx, r + .5) / np.pi + .5; q = np.floor(a * (2 * n + 1)).astype(int); m = box(o, cx - r, y - h, cx + r + 1, y) & (q % 2 == 0); o[m] = R[t][m]; e = m & (Y == y - h); o[e] = R[np.clip(t + 1, 0, len(R) - 1)][e]
    b = box(o, cx - r + 1, y + drop, cx + r, y + drop + 3) & (q % 2 == 0); o[b] = R[np.clip(t - 1, 0, len(R) - 1)][b]; g = box(o, cx - r + 1, y + drop, cx + r, y + drop + 2) & (q % 2 == 1); o[g] = R[0]
def teeth(o, x0, x1, y, R, t=3, w=7, gap=5, h=6, side=1):
    """Battlements along a wall: lit on top, with a thickness you can see on one side."""
    x = x0
    while x < x1:
        e = min(x + w, x1, o.shape[1])
        if x < 0 or e <= x: x += w + gap; continue
        o[y - h:y, x:e] = R[t]; o[y - h, x:e] = R[min(t + 2, len(R) - 1)]; o[y - h + 1:y, (e - 1 if side > 0 else x)] = R[min(t + 1, len(R) - 1)]; o[y - h + 1:y, (x if side > 0 else e - 1)] = R[max(t - 1, 0)]; x += w + gap
def cone(o, cx, y0, y1, r, R, lit=.8, rows=None, tile=6., hi=4.3, lo=.4, seed=0, flare=1.25, bow=.22):
    """A pointed slate roof: tip at y0, eaves at y1, slates in rows that bow round it."""
    Y, X = grid(o); u = np.clip((Y - y0) / (y1 - y0), 0, 1); rr = r * (u ** flare * .94 + .06 * (u > .02)); a = round_(X, cx, np.maximum(rr, .6) + .5); low = y1 + np.sqrt(np.clip(1 - ((X - cx) / (r + .5)) ** 2, 0, 1)) * bow * r * .55; m = (np.abs(X - cx) <= rr) & (Y >= y0) & (Y < y1); m |= (Y >= y1) & (Y <= low) & (np.abs(X - cx) <= r)
    v = Y - np.cos(a) * rr * bow; rows = rows or max(4, int((y1 - y0) / 5)); b = (v - y0) / (y1 - y0) * rows + 50; j = np.floor(b).astype(int); T = barrel(X, cx, np.maximum(rr, .6) + .5, lit, hi, lo); i = np.floor(a * np.maximum(rr, 2) / tile * 1. + (j % 2) * .5 + 100 + 0).astype(int); per = np.maximum(3, np.round(r * np.clip((j - 50 + 1) / rows, .1, 1) ** flare * np.pi / tile)); i = np.floor((a / np.pi + .5) * per + (j % 2) * .5).astype(int); t = np.clip(np.round(T + np.where(rnd(i, j, seed) < .12, -.6, 0)), 0, len(R) - 1).astype(int)
    lowrow = np.zeros_like(m); lowrow[:-1] = j[:-1] != j[1:]; side = np.zeros_like(m); side[:, 1:] = (i[:, 1:] != i[:, :-1]) & (j[:, 1:] == j[:, :-1]); t = np.where(lowrow, np.clip(t - 2, 0, 9), np.where(side, np.clip(t - 1, 0, 9), t)); o[m] = R[t][m]
    e = m & ~np.roll(m, -1, 0) & (Y > y1 - 3); o[e] = R[0]; return m
def gable(o, x0, x1, y0, y1, R, t=2.6, tile=6, row=5, seed=0, skew=0, tones=None):
    """A sloping roof that faces us: ridge along the top, slates in rows. skew: how far the ridge is shorter at each end."""
    Y, X = grid(o); m = area(o, [(x0 + skew, y0), (x1 - 1 - skew, y0), (x1 - 1, y1 - 1), (x0, y1 - 1)]); j = np.floor((Y - y0) / row).astype(int); i = np.floor((X - x0) / tile + (j % 2) * .5).astype(int); r = rnd(i, j, seed); T = (tones if tones is not None else np.full(m.shape, t)); q = np.clip(np.round(T + np.where(r < .14, -1, np.where(r > .93, 1, 0))), 0, len(R) - 1).astype(int); low = (Y - y0) % row == row - 1; sd = np.zeros_like(m); sd[:, 1:] = i[:, 1:] != i[:, :-1]; q = np.where(low, np.clip(q - 2, 0, 9), np.where(sd, np.clip(q - 1, 0, 9), q)); o[m] = R[q][m]; rd = m & (Y <= y0 + 1); o[rd] = R[min(len(R) - 1, int(t) + 2)]; return m
def archm(o, cx, base, w, h, point=0.):
    """The hole of an arch, w across and h high."""
    Y, X = grid(o); r = w / 2; sp = base - h + r * (1 + point); d = np.abs(X - cx) ; return (d < r) & (Y < base) & ((Y >= sp) | ((d / r) ** 2 + ((sp - Y) / (r * (1 + point))) ** 2 < 1))
def arch(o, cx, base, w, h, thick, tone, R, n=11, sh=6, seed=0, point=0.):
    """The dressed stones round an arch, each one wedged to its neighbours, blocks down its sides."""
    Y, X = grid(o); out = archm(o, cx, base, w + 2 * thick, h + thick, point) & ~archm(o, cx, base, w, h, point); sp = base - h + w / 2 * (1 + point); an = np.arctan2(sp - Y, X - cx) / np.pi; ids = np.where(Y < sp, np.floor(an * n) + 200, np.floor((Y - sp) / sh) + 400 * (X > cx) + 1000).astype(int)
    q = np.where(out, ids, -1); u, inv = np.unique(q, return_inverse=True); mid = nd.mean(tone, inv, range(len(u)))[inv].reshape(q.shape); t = np.round(mid + np.where(rnd(q, seed) < .25, -1, 0)).astype(int); s = np.zeros_like(out); s[1:] |= (q[1:] != q[:-1]) & (q[:-1] >= 0); s[:, 1:] |= (q[:, 1:] != q[:, :-1]) & (q[:, :-1] >= 0); t = np.where(s, t - 1, t); t = np.clip(t, 0, len(R) - 1); o[out] = R[t][out]; return out
def window(o, x, y, w, h, hot='ffe08c', warm='f0a044', frame='1a1a34', glow=None, bar=True):
    """A lit window: round on top, a bar and a sill, brighter low down where the candle is."""
    m = archm(o, x + w / 2 - .5, y + h, w, h); f = nd.binary_dilation(m, np.ones((3, 3))) & ~m & (grid(o)[0] < y + h); fill(o, f, frame); fill(o, m, warm); Y, X = grid(o); fill(o, m & (Y > y + h * .42), hot)
    if bar and w > 3: fill(o, m & (X == x + w // 2), 'a05c34'); fill(o, m & (Y == y + int(h * .55)), 'a05c34')
    if glow: fill(o, box(o, x - 1, y + h, x + w + 1, y + h + 1), glow)

# ---- cloth
STAR = ('...o...', '...o...', '..o#...', 'oo###--', '.o###-.', '..###-.', '..#.#-.', '.o...#.'), ('.....o.....', '.....o.....', '....o##....', '....o##....', 'oooo####---', '.oo#####--.', '..oo####-..', '...o####-..', '...o####-..', '..o##.##-..', '..o#...#-..', '.o.......-.')
def banner(o, x, y, w, h, R, trim, sign=True, wave=0., tail=7, seed=0, dark=0):
    """A long banner on a pole, with folds down it, a border and a star. R: five tones of the cloth, dark to light."""
    Y, X = grid(o); u = (X - x) / w; end = y + h - tail * (1 - np.abs(u * 2 - 1)); dx = np.round(np.sin(Y / 9 + wave) * np.clip((Y - y) / h, 0, 1) * 1.4); xx = X - dx; u = (xx - x) / w; m = (xx >= x) & (xx < x + w) & (Y >= y) & (Y < end); f = np.sin(u * 9 + 1.1 + (Y - y) * .012 + wave * .3); t = np.where(f > .55, 3, np.where(f > -.35, 2, 1)) - dark; t = np.where(Y < y + 2, t - 1, t); t = np.clip(t, 0, len(R) - 1); o[m] = R[t][m]; TR = trim; b = m & ((xx == x) | (xx == x + w - 1) | (Y > end - 3)); o[b] = TR[np.clip(t - 1, 0, len(TR) - 1)][b]
    if sign:                                                     # a gold star of five points, drawn by hand in two sizes
        S_ = STAR[w >= 15]; sx, sy = x + (w - len(S_[0]) + 1) // 2, y + int(h * .22)
        for b_, row in enumerate(S_):
            for a_, ch in enumerate(row):
                if ch != '.': yy = sy + b_; xx_ = sx + a_ + int(dx[yy, sx + a_]); o[yy, xx_] = TR[{'#': 2, 'o': 3, '-': 1}[ch]]
    fill(o, box(o, x - 2, y - 2, x + w + 2, y - 1), '5a3a50'); fill(o, box(o, x - 2, y - 1, x + w + 2, y), '2a1c34'); return m
def pennant(o, x, y, w, h, R, f=0, n=6, d=1):
    """A flag in the wind from a pole at x, blowing towards d."""
    for i in range(w): yy = y + int(round(np.sin(i / 3.4 - f / n * 2 * np.pi) * min(1.6, i * .28))); k = max(1, int(round(h * (1 - i / w * .8)))); t = 2 if np.cos(i / 3.4 - f / n * 2 * np.pi) > 0 else 1; xx = x + d * (i + 1); a = yy + (h - k) // 2; o[a:a + k, xx] = R[t]; o[a, xx] = R[min(t + 1, len(R) - 1)]
def sagline(p, q, drop, n=60): u = np.linspace(0, 1, n); return [(p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a + drop * 4 * a * (1 - a)) for a in u]

# ---- ground
def cobbles(o, m, vy, cx, tone, R, sw=16., rows=1.0, seed=0, odd=.16, bend=None, fire=None, jit=.3):
    """Cobbles going away to a point at height vy: rows close up and stones shrink with distance. Each has a dark seam, a lit top edge where it's big enough, and its corners knocked off."""
    Y, X = grid(o); z = 100. / np.maximum(Y - vy, 1); j = np.floor(-np.log(np.maximum(Y - vy, 1)) * -rows * 9).astype(int); c = cx if bend is None else cx + bend; a = (X - c) * z / sw; i = np.floor(a + (j % 2) * .5 + rnd(j, seed) * .4 + 500).astype(int); idx = np.where(m, j * 8191 + i, -10 ** 6); u, inv = np.unique(idx, return_inverse=True); inv = inv.reshape(idx.shape); mid = nd.mean(tone, inv, range(len(u)))[inv]; r = rnd(i, j, seed); n = len(R); t = np.round(mid + np.where(r < odd * .5, -1, 0) + np.where(r > 1 - odd * .5, 1, 0)); up = np.zeros_like(m); up[1:] = idx[1:] != idx[:-1]; lf = np.zeros_like(m); lf[:, 1:] = idx[:, 1:] != idx[:, :-1]; tall = nd.sum(m, inv, range(len(u)))[inv]
    dn, rt = np.zeros_like(m), np.zeros_like(m); dn[:-1] = up[1:]; rt[:, :-1] = lf[:, 1:]; s = up | lf; big = tall > 34; corner = big & ~s & ((np.roll(up, 1, 0) & (np.roll(lf, 1, 1) | rt)) | (dn & (np.roll(lf, 1, 1) | rt))); s |= corner; top = np.roll(up, 1, 0) & ~s; t = np.where(s, t - 1.6, np.where(top & big, t + 1, np.where(dn & big, t - .6, t))); P = R[np.clip(np.round(t), 0, n - 1).astype(int)]
    if fire is not None: w, R2, u_ = fire; g = nd.mean(w, inv, range(len(u)))[inv] + (r - .5) * jit > .5; P = np.where(g[..., None], R2[np.clip(np.round(t + u_), 0, len(R2) - 1).astype(int)], P)
    o[m] = P[m]; return o
LEAF = ['.##.', '####', '.###'], ['.#..', '###.', '####'], ['.###', '####', '##..'], ['..#.', '.###', '####', '.##.']
def leaves(o, cx, cy, rx, ry, R, light=(.5, -.8), seed=0, thick=1., size=1, lit=None):
    """A bush, or the head of a tree: clumps of leaves laid from the dark inside to the lit outside, so its edge is made of leaves and not of noise."""
    g = np.random.default_rng(seed); lx, ly = light; n = int(rx * ry * .16 * thick); base = oval(o, cx, cy, rx * .93, ry * .93); fill(o, base, R[0]); P = []
    for i in range(n): a, d = g.random() * 2 * np.pi, np.sqrt(g.random()); u, v = np.cos(a) * d, np.sin(a) * d; s = (u * lx + v * ly) + .15; P.append((s + g.random() * .3, u, v))
    for s, u, v in sorted(P):
        t = int(np.clip(1 + (s + .55) * (len(R) - 2) / 1.5, 1, len(R) - 1)); x, y = int(cx + u * rx), int(cy + v * ry); st = LEAF[g.integers(4)]
        for b, row in enumerate(st):
            for a, ch in enumerate(row):
                if ch == '#' and 0 <= y + b - 2 < o.shape[0] and 0 <= x + a - 2 < o.shape[1]: o[y + b - 2, x + a - 2] = R[t if b < len(st) - 1 else t - 1]
def tuft(o, x, y, R, n=3, h=5, seed=0):
    """A few blades of grass from one root."""
    for i in range(n):
        k = i - (n - 1) / 2; hh = h - abs(k) * 1.2 - (seed + i) % 2
        for q in range(int(hh)): xx = int(round(x + k * (.7 + q * .32))); yy = int(y - q); 0 <= yy < o.shape[0] and 0 <= xx < o.shape[1] and o.__setitem__((yy, xx), R[min(len(R) - 1, 1 + int(q / hh * (len(R) - 1)))])
def pool(o, x, y, rx, ry, m=None, cols=None, k=1., up=None):
    """Light lying on the ground: every dot under it goes up the scene's own ramp, in rings with dots between."""
    Y, X = grid(o); d = np.hypot((X - x) / rx, (Y - y) / ry); return np.clip((1 - d) * k, 0, None)
def halo(o, x, y, r, c, k=.8, keep=None):
    """Glow in the air round a light: dots that thin out evenly, over whatever is behind."""
    Y, X = grid(o); d = np.hypot(X - x, Y - y) / r; m = (1 - d) * k > bayer(o); m = m if keep is None else m & keep; fill(o, m & (o[..., 3] > 0), c); return o
def lantern(o, x, y, big=False):
    """A paper lantern on a string: a cap, a bright heart, a warm edge."""
    x, y = int(x), int(y); w = 2 if big else 1; o[y, x - w + 1:x + w] = hx('5a3a50'); o[y + 1:y + (5 if big else 4), x - w:x + w + 1] = hx('f8a83c'); o[y + 1:y + (5 if big else 4), x - w + 1:x + w] = hx('fff2c0'); o[y + (5 if big else 4), x - w + 1:x + w] = hx('c86a3c')
def stamp(rows, key):
    """A little drawing written out in letters, a letter a dot."""
    h, w = len(rows), max(map(len, rows)); o = pane(w, h)
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in key: o[y, x] = hx(key[ch])
    return o
def outline(p, c, sides=((1, 0), (-1, 0), (0, -1)), pad=1):
    """One dot of dark round a figure, outside it."""
    q = np.pad(p, ((pad, pad), (pad, pad), (0, 0))); m = q[..., 3] > 0; e = np.zeros_like(m)
    for dx, dy in sides: e |= np.roll(m, (dy, dx), (0, 1))
    q[e & ~m] = hx(c) if isinstance(c, str) else c; return q
def lone(o, m=None):
    """How many dots stand by themselves, unlike all eight round them, leaving out the ones in m."""
    a = o[..., 0].astype(int) << 16 | o[..., 1].astype(int) << 8 | o[..., 2]; s = np.zeros(a.shape, bool)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx or dy: s |= np.roll(a, (dy, dx), (0, 1)) == a
    return (~s & (m if m is not None else True))

# ---- people, small and whole
SKIN = ['7a4038 b87058 e8b088 fcdcb8', '5c3030 8c5444 b87c5c dca880', '88483c c87c5c f4bc94 ffe4c4', '4a2830 6c4038 94604c b88468']
HAIR = dict(brown='3a2028 5c3430 84503c ac7450', dark='1c1828 302840 4c4460 6c6888', fair='7a4c28 b07c34 dcb050 f8dc84', red='54202c 88342c bc5834 e4884c', grey='4c4860 74708c a4a0b4 d4d0d8', white='74708c a8a4b8 d8d4dc f8f4ec', plum='34204c 54386c 785894 a084b4')
CLOTH = dict(red='4c1428 7c2030 ac3c40 d4685c', blue='1c2450 2c3c78 4860a0 7090c8', green='1c3434 2c5444 4c7c54 7ca468', cream='6c5868 a08c88 d8c8ac f8ecd0', gold='6c4028 a87034 d8a44c f4d484', plum='30204c 503468 785088 a47cac', brown='2c1c28 4c3034 744c40 a07458', teal='143844 1f5c64 3c8c88 70bca8', rose='54284c 8c4868 c07488 e8a8a8', slate='24263c 3c4460 60708c 90a4b8')
def limb(o, pts, w, R, hand=None, hw=None):
    """An arm: a line of round dots, darker underneath, with a hand on the end."""
    m = np.zeros(o.shape[:2], bool)
    for (a, b), (c, d) in zip(pts, pts[1:]):
        for u in np.linspace(0, 1, 24): m |= oval(o, a + (c - a) * u, b + (d - b) * u, w, w)
    e = nd.binary_dilation(m, [[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~m; o[e] = R[0]; o[m] = R[2]; o[edge(m, 0, 1) | edge(m, 1, 1)] = R[1]
    if hand is not None: x, y = pts[-1]; h = oval(o, x, y, hw or w + .3); e = nd.binary_dilation(h, [[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~h & ~m; o[e] = hand[0]; o[h] = hand[2]; o[edge(h, 0, 1)] = hand[1]
def person(h, look=1, skin=0, hair='brown', style='short', top='red', low='brown', arms=('up', 'down'), hat=None, hatc='red', beard=False, mouth='grin', apron=False, child=False, hold=None, back=False):
    """Somebody h dots tall who faces us, a little turned to look (-1 left, 1 right). Big simple shapes, one line round them, eyes of whole dots; what doesn't fit at this size isn't there."""
    r = max(3.2, h * (.21 if child else .178)); w = int(h * 1.3) + 14; top_ = int(h * .5) + 8; o = pane(w, h + top_ + 2); Y, X = grid(o); cx = w // 2; base = h + top_; S, HR, TP, LW, HC = ramp(SKIN[skin]), ramp(HAIR[hair]), ramp(CLOTH[top]), ramp(CLOTH[low]), ramp(CLOTH.get(hatc) or HAIR[hatc]); cy = top_ + r * 1.02; sh = cy + r * .92; sw = h * (.15 if child else .16); waist = sh + h * .22; big = r > 6; L = '1a1630'
    long_ = low in CLOTH and style in ('long', 'bun', 'braid', 'tails') ; hem = base - h * .07
    def shape(m, R, t=2, dark=1): e = nd.binary_dilation(m, [[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~m; o[e] = R[0]; o[m] = R[t]; u = (X - cx) * -look > 0; k = nd.binary_erosion(m, np.ones((1, 3)), max(1, int(r / 3))); o[m & ~k & u] = R[dark]; o[edge(m, 0, 1)] = R[dark]
    # hair behind
    if style in ('long', 'tails') and not back: m = area(o, [(cx - r * 1.12, cy - r * .3), (cx + r * 1.12, cy - r * .3), (cx + r * 1.3, cy + r * 1.7), (cx + r * .5, cy + r * 2.1), (cx - r * .5, cy + r * 2.1), (cx - r * 1.3, cy + r * 1.7)]); shape(m, HR, 1, 0)
    # legs and skirt
    if long_: shape(area(o, [(cx - sw * .62, waist - 1), (cx + sw * .62, waist - 1), (cx + sw * 1.35, hem), (cx - sw * 1.35, hem)]), LW)
    else:
        for s in (-1, 1): shape(area(o, [(cx + s * sw * .1, waist - 1), (cx + s * sw * .8, waist - 1), (cx + s * sw * .8, hem), (cx + s * sw * .22, hem)]), LW, 2 if s == look else 1)
    for s in (-1, 1): m = oval(o, cx + s * sw * .5, base - 1.2, max(1.6, h * .05), max(1.2, h * .03)); fill(o, m, '3a2430')
    if long_ and h > 40:
        for k in (-.5, .05, .55): fill(o, line_(o, [(cx + sw * k * .7, waist + 2), (cx + sw * k * 1.7, hem - 1)]) & (Y < hem - 1), LW[1])
        o[box(o, cx - sw * 1.3, hem - 2, cx + sw * 1.3 + 1, hem - 1) & (o[..., :3] == LW[2][:3]).all(-1)] = LW[3]
    # arms that hang go behind the body
    pt = {'up': [(sw * 1.5, -h * .02), (sw * 1.72, -h * .25)], 'wave': [(sw * 1.7, h * .02), (sw * 2.2, -h * .16)], 'high': [(sw * 1.42, -h * .1), (sw * 1.36, -h * .42)], 'down': [(sw * 1.25, h * .14), (sw * 1.2, h * .26)], 'hip': [(sw * 1.8, h * .12), (sw * .9, h * .2)], 'clap': [(sw * 1.35, h * .12), (sw * .28, h * .06)], 'mouth': [(sw * 1.5, h * .06), (sw * .75, -h * .06)]}; aw = max(.9, h * .034)
    ends = []
    def arm(i, k): s = (-1, 1)[i]; q = [(cx + s * sw * .82, sh + h * .05)] + [(cx + s * a, sh + h * .05 + b) for a, b in pt[k]]; limb(o, q, aw, TP, S, aw + .5); ends.append((q[-1][0], q[-1][1], s, k))
    for i, k in enumerate(arms):
        if k in ('down', 'up', 'wave', 'high', 'hip'): arm(i, k)
    m = area(o, [(cx - sw * .5, sh - 1), (cx + sw * .5, sh - 1), (cx + sw, sh + h * .05), (cx + sw * .74, waist), (cx - sw * .74, waist), (cx - sw, sh + h * .05)]); shape(m, TP)
    if apron: a = area(o, [(cx - sw * .42, sh + h * .07), (cx + sw * .42, sh + h * .07), (cx + sw * .7, waist + h * .16), (cx - sw * .7, waist + h * .16)]); A = ramp(CLOTH['cream']); o[a] = A[2]; o[edge(a, -look, 0) | edge(a, 0, 1)] = A[1]
    if not apron and not back and big: fill(o, box(o, cx + look, sh + h * .07, cx + look + 1, waist - 2) & (o[..., 3] > 0), TP[1])
    if not apron and not back and big: b = box(o, cx - sw * .74, waist - 1, cx + sw * .74 + 1, waist + 1); o[b & (o[..., 3] > 0)] = LW[0]; a = area(o, [(cx - r * .34, sh - 1), (cx + r * .34, sh - 1), (cx, sh + h * .06)]); o[a] = S[1]
    for i, k in enumerate(arms):
        if k in ('clap', 'mouth'): arm(i, k)
    # head
    face = oval(o, cx, cy, r * .92, r); shape(face, S, 3 if skin != 3 else 2, 2 if skin != 3 else 1)
    if back: shape(oval(o, cx, cy - r * .05, r * 1.06, r * 1.04), HR, 2, 1)
    else:
        f = look * r * .16
        for s in (-1, 1):
            ex = int(round(cx + f + s * r * .42)); ey = int(round(cy + r * .16))
            if big: o[ey - 2:ey + 2, ex:ex + 2] = hx('241828'); o[ey + 3, (ex + 1 if s > 0 else ex - 1):(ex + 3 if s > 0 else ex + 1)] = S[1] if skin % 2 else hx('f09c84')
            else: o[ey, ex] = hx('2a1c34'); (r > 4.4) and o.__setitem__((ey - 1, ex), hx('2a1c34'))
        mx, my = int(round(cx + f)), int(round(cy + r * .62))
        if big: o[my, mx - 1:mx + 3] = hx('5c1c2c'); o[my + 1, mx:mx + 2] = hx('d4685c') if mouth == 'grin' else hx('5c1c2c'); 
        elif r > 4.4: o[my, mx:mx + 2] = hx('7c2838')
        elif r > 3.2: o[my, mx] = hx('9c4840')
        if beard: b = oval(o, cx + f * .5, cy + r * .82, r * .8, r * .62) & (Y > cy + r * .42); shape(b, HR, 2, 1); o[my, mx - (1 if big else 0):mx + 2] = hx('5c1c2c')
        # hair in front: a cap with a parting, locks at the sides
        cap = oval(o, cx, cy - r * .12, r * 1.08, r * 1.0) & (Y < cy - r * .22 + np.abs(X - cx - f * 2.) * -.0 + (np.abs(X - cx) > r * .72) * r * .62); 
        if style == 'curly': cap |= sum(oval(o, cx + np.cos(a) * r * .92, cy - r * .2 + np.sin(a) * r * .86, r * .42) for a in np.linspace(np.pi * .92, np.pi * 2.08, 7)) > 0
        if style == 'bald': cap = (oval(o, cx, cy - r * .02, r * 1.1, r * .9) & (np.abs(X - cx) > r * .78) & (Y < cy + r * .3))
        if cap.any(): shape(cap, HR, 2, 1)
        if style != 'bald' and r > 4: hi = cap & ~nd.binary_erosion(cap, iterations=1) ; g = oval(o, cx + look * r * .35, cy - r * .62, r * .42, r * .16) & cap; o[g] = HR[3]
        if style != 'bald' and big: p_ = area(o, [(cx + f - 1, cy - r * .3), (cx + f + 2, cy - r * .3), (cx + f + look, cy - r * .52)]); o[p_] = S[2]
    if style == 'bun': shape(oval(o, cx - look * r * .3, cy - r * 1.12, r * .46, r * .4), HR, 2, 1)
    if style == 'tails': [shape(oval(o, cx + s * r * 1.25, cy + r * .35, r * .34, r * .8), HR, 2, 1) for s in (-1, 1)]
    if style == 'braid': shape(oval(o, cx - look * r * .95, cy + r * 1.35, r * .3, r * .95), HR, 2, 1)
    # hats
    y0 = cy - r * .42
    if r > 5.5 and style != 'bald':                                # strands: a few dark lines down the hair, following it round
        al = np.isin(np.arange(X.shape[1])[None], [int(cx + r * k) for k in ((-.62, -.14, .34, .78) if look > 0 else (-.78, -.34, .14, .62))]); hm = (o[..., :3] == HR[2][:3]).all(-1) & (Y < cy - r * .3) & (Y > cy - r * .86); o[hm & al & ((Y + X) % 5 > 0)] = HR[1]
        if style in ('long', 'braid', 'tails', 'curly'): hm = (o[..., :3] == HR[1][:3]).all(-1) & (Y > cy + r * .2); o[hm & (X % 4 == 1)] = HR[0]
    if hat == 'brim': shape(oval(o, cx, y0, r * 1.62, r * .34), HC, 2, 1); shape(oval(o, cx, y0 - r * .1, r * .94, r * .86) & (Y < y0), HC, 2, 1); o[box(o, cx - r * .9, y0 - r * .22, cx + r * .9 + 1, y0 - r * .02) & (o[..., 3] > 0)] = HC[0]
    if hat == 'cap': shape(oval(o, cx - look * r * .1, y0 - r * .16, r * 1.12, r * .7) & (Y < y0 + r * .1), HC, 2, 1)
    if hat == 'point': shape(area(o, [(cx - r * .95, y0), (cx + r * .95, y0), (cx - look * r * .7, y0 - r * 1.8)]), HC, 2, 1); shape(oval(o, cx, y0, r * 1.6, r * .32), HC, 2, 1)
    if hat == 'scarf': m = oval(o, cx, cy - r * .1, r * 1.12, r * 1.06) & ((Y < cy - r * .28) | (np.abs(X - cx) > r * .82) & (Y < cy + r * .6)); shape(m, HC, 2, 1)
    if hat == 'toque': shape(box(o, cx - r * .8, y0 - r * .6, cx + r * .8 + 1, y0 + 1), HC, 2, 1); shape(oval(o, cx, y0 - r * .95, r * 1.08, r * .56), HC, 3, 1)
    if hat == 'crown': G = ramp(CLOTH['gold']); m = area(o, [(cx - r * .8, y0), (cx - r * .9, y0 - r * .85), (cx - r * .4, y0 - r * .4), (cx, y0 - r), (cx + r * .4, y0 - r * .4), (cx + r * .9, y0 - r * .85), (cx + r * .8, y0)]); shape(m, G, 3, 2)
    # what's in a raised hand
    if hold and ends:
        x, y, s, k = min(ends, key=lambda e: e[1]); x, y = int(round(x)), int(round(y))
        if hold == 'hat': shape(oval(o, x + s, y - r * .55, r * 1.25, r * .3), HC, 2, 1); shape(oval(o, x + s, y - r * .6, r * .75, r * .72) & (Y < y - r * .6), HC, 2, 1)
        if hold == 'flag': fill(o, box(o, x, y - int(r * 2.1), x + 1, y + 1), '5c3430'); P = ramp('7a1e30 aa2e38 d44c44 ee7c5c') if hatc != 'gold' else ramp('8a5424 c48a34 ecbc50 fce08c'); a = area(o, [(x + s, y - r * 2.1), (x + s * r * 1.5, y - r * 1.5), (x + s, y - r * .9)]); o[a] = P[2]; o[edge(a, 0, 1)] = P[1]
        if hold == 'lantern': k_ = max(1, int(r * .36)); fill(o, box(o, x - k_ - 1, y - 2 * k_ - 3, x + k_ + 2, y - 1), '3a2430'); fill(o, box(o, x - k_, y - 2 * k_ - 2, x + k_ + 1, y - 2), 'ffd874'); fill(o, box(o, x, y - 2 * k_ - 1, x + 1, y - 2), 'fff8dc')
        if hold == 'mug': k_ = max(1, int(r * .4)); fill(o, box(o, x - k_, y - 2 * k_ - 1, x + k_ + 1, y), 'c48a34'); fill(o, box(o, x - k_, y - 2 * k_ - 2, x + k_ + 1, y - 2 * k_), 'fff4e0')
        if hold == 'kerchief': a = area(o, [(x, y - 1), (x + s * r * .9, y - r * 1.1), (x + s * r * 1.3, y - r * .3)]); o[a] = hx('f8ecd0'); o[edge(a, 0, 1)] = hx('a08c88')
    return o, cx, base
def evening(p, side, near, cool=(.68, .62, .82), lift=(1.05, .96, .88), rim='ffd088', rk=.66, face=None):
    """A figure in this light: the side towards the gate (side) keeps its own colours, a touch warm, with a bright edge of one dot; the far side sinks into blue. near: 0 far off and all warm, 1 here and more in shade. A face stays readable: only its far cheek and its hair go into the shade."""
    o = p.copy(); m = o[..., 3] > 0; h, w = m.shape; X = np.arange(w); c = o[..., :3].astype(float); a = np.full(m.shape, -1.)
    for y in range(h):
        xs = np.where(m[y])[0]
        if len(xs): a[y] = (X - xs.min()) / max(1, xs.max() - xs.min())
    xs = np.where(m.any(0))[0]; g = (X - xs.min()) / max(1, xs.max() - xs.min()); a = a * .6 + g[None] * .4; u = a if side > 0 else 1 - a; skin = (c[..., 0] > c[..., 2] * 1.18) & (c @ [.3, .59, .11] > 128); cut = np.where(skin, .18 + .1 * near, .28 + .26 * near); t = (u > cut)[..., None]; q = np.where(t, c * np.array(lift) * (1.05 - .10 * near), c * np.array(cool) * (1.08 - .10 * near)); lm = c @ [.3, .59, .11]
    e = m & ~np.roll(m, -side, 1); e |= m & ~np.roll(m, 1, 0) & (u > .62); e &= u > .5; inn = np.roll(c, side, 1); inn = np.where((np.roll(m, side, 1))[..., None], inn, c); q[e] = inn[e] * (1 - rk) + np.array(hx(rim)[:3], float) * rk; o[..., :3] = np.clip(q, 0, 255); return o
