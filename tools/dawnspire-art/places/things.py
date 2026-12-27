"""Things that stand in the forest temple's places: trees, ruins, ferns, bushes with eyes, lanterns. Each is closed with its own outline and lies at its own depth."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stagekit as K
from stagekit import *
R = lambda s: np.random.default_rng(abs(int(s)))
def mossy(c, box, seed, much=.0, k='moss', cy=9, cx=16, base=0., on=('bark', 'bark2', 'stone', 'stone2', 'slab')):
    """Moss that lies on what is already there, thick where a thing faces up and the light."""
    x0, y0, x1, y1 = [int(q) for q in box]; x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, c.w), min(y1, c.h)
    if x1 <= x0 or y1 <= y0: return
    s = np.s_[y0:y1, x0:x1]; n = noise(y1 - y0, x1 - x0, cy, cx, seed); own = c.own[s]; v = c.v[s]; ids = [c.names.index(q) for q in on if q in c.names]; m = own & np.isin(c.r[s], ids) & (n + (v - 2.6) * .22 > .55 - much); m &= nd.binary_opening(m, np.ones((2, 2)))
    e = m & ~np.roll(m, -1, 0); g = m & ~np.roll(m, 1, 0); f = m & (noise(y1 - y0, x1 - x0, 2.6, 3.4, seed + 1) > .62); c.v[s] = np.where(m, np.clip(np.floor(v) + .35 + base - e * 1.1 + g * .9 + f * 1., 1, 4.6), v); c.r[s] = np.where(m, c.ramp(k), c.r[s])
def tree(c, x, foot, w, seed=0, lean=0, z=.3, k='bark', top=-10, roots=5, reach=1.5, flare=1.0, line=0, bark=1., branches=(), moss=-.12, base=0.):
    """A big old tree: the trunk swells to its foot, and the roots run out of that swelling over the ground."""
    r = R(seed); c.begin(z); H = foot - top; P = smooth([(x, foot + w * .02), (x + lean * .1, foot - H * .22), (x + lean * .4 + r.uniform(-.06, .06) * w, foot - H * .55), (x + lean, top)], 60)
    wide = lambda t: w / 2 * (.80 - .16 * t + flare * .62 * np.exp(-t * H / (w * .42)))
    rs = np.linspace(-1, 1, roots) + r.uniform(-.1, .1, roots); order = np.argsort(-np.abs(rs))
    def root(q, front):
        L = w * reach * (.42 + .62 * abs(q)) * r.uniform(.85, 1.15); dy = w * (.05 + .13 * (1 - abs(q))) + front * 3; s = np.sign(q) or 1; p = [(x + q * w * .34, foot - w * .55), (x + q * w * .62, foot - w * .20), (x + q * w * .62 + s * L * .38, foot + dy * .4 - 1), (x + q * w * .6 + s * L * .72, foot + dy * .7 + r.uniform(-2, 2)), (x + q * w * .6 + s * L, foot + dy)]
        c.tube(smooth(p), 0, 0, k, base - .1, seed + int(q * 50) + 60, bark=bark * .8, line=1. if line is not None else None, wide=lambda t: w * .17 * (1 - t) ** .75 + 1.2)
    for i in order[:max(2, roots // 2)]: root(rs[i], 0)
    for (h, dx, dy, bw) in branches: y = foot - h; c.tube(smooth([(x + np.sign(dx) * w * .1 + lean * h / H, y), (x + dx * .45 + lean * h / H, y + dy * .30), (x + dx, y + dy)]), bw, bw * .3, k, base - .15, seed + int(h), bark=bark * .7, line=1. if line is not None else None)
    c.tube(P, 0, 0, k, base, seed, bark=bark, line=1. if line is not None else None, wide=wide, cut=True)
    for i in order[max(2, roots // 2):]: root(rs[i], 1)
    if moss is not None: mossy(c, (x - w * 2.4, top, x + w * 2.4, foot + w * .4), seed + 5, moss, cy=13, cx=11)
    c.end(line)
def ghost(c, x, foot, w, seed, z, top=-10, lean=0, k='bark2', branches=2, base=0.):
    """A tree far off: one flat shape with a lighter side and a pair of bare limbs. No line round it."""
    r = R(seed); c.begin(z); H = foot - top; P = smooth([(x, foot), (x + lean * .2, foot - H * .3), (x + lean, top)], 40); f = lambda t: w / 2 * (.86 - .2 * t + .75 * np.exp(-t * H / (w * .7)))
    for i in range(branches): h = r.uniform(.42, .92) * H; s = 1 if (i + seed) % 2 else -1; q = x + lean * h / H; b = r.uniform(1.4, 3.) * w; c.tube(smooth([(q, foot - h), (q + s * b * .5, foot - h - b * .28), (q + s * b, foot - h - b * r.uniform(.5, .9))]), w * .34, w * .1, k, base, line=None)
    c.tube(P, 0, 0, k, base, line=None, wide=f, cut=True); c.end(None, rim=False); 
def crown(c, x, y, rx, ry, seed, z, k='leaf', size=7., n=6, base=0., line=0, hang=True, lit=1.):
    """A tree's head: clumps, the back ones low and dark, the front ones round and lit on top."""
    r = R(seed); c.begin(z); o = [(x + r.uniform(-.72, .72) * rx, y + r.uniform(-.6, .55) * ry, r.uniform(.34, .52)) for _ in range(n)]; o.sort(key=lambda q: q[1]); c.leaves(x, y, rx * .92, ry * .8, k, size, seed, base - .8, low=1.7 + base * .5, fill=1.25, line=.8 if line is not None else None, lit=lit)
    for i, (a, b, q) in enumerate(o): c.leaves(a, b, rx * q, ry * q * 1.1, k, size, seed * 7 + i, base + r.uniform(-.25, .15), low=1.6 + base * .5, line=.8 if line is not None else None, lit=lit, fill=1.35)
    c.end(line)
def stones(c, x, y, w, h, seed, k='stone', z=.5, course=12, base=3., gap=1, top=None, line=0, lay=1.6, close=True):
    """A wall of cut stones, its upper edge broken along top (0 to 1 across the width gives how much of the height is left)."""
    r = R(seed); c.begin(z) if close else None; n = int(round(h / course)); yb = y + h
    for j in range(n):
        yy = yb - (j + 1) * course; xx = x - (r.uniform(.2, .8) * course if j % 2 else 0)
        while xx < x + w:
            bw = int(course * lay * r.uniform(.75, 1.35)); a, b = max(xx, x), min(xx + bw, x + w); mid = ((a + b) / 2 - x) / w
            if b - a > 4 and (top is None or (j + .6) / n <= top(mid)): c.block(a, yy, b - a - gap, course - gap, k, base + r.choice([-.35, 0, 0, .3]), r, line=1.)
            xx += bw
    if close: c.end(line)
def backing(c, x, y, w, h, k, v=.6): c.lay(np.ones((int(h), int(w)), bool), x, y, k, v)
def sign(c, x, y, S, k='stone', cut=1., lit=4.6, eye=None):
    """The forest temple's sign: two leaves laid point to point like an eyelid above and one below, a seed between them. S: half its width."""
    n = int(S * 2 + 5); Y, X = np.mgrid[:n, :n]; u, w = (X - n // 2) / S, (Y - n // 2) / S; a = np.clip(1 - np.abs(u) ** 1.7, 0, 1); lid = .66 * a; t = max(1.25 / S, .13); In = np.abs(w) <= lid; g = In & (np.abs(w) > lid - t * 1.15) | (np.hypot(u, w) < (.30 if S < 9 else .24))
    if S >= 9:
        g |= (np.abs(np.hypot(u, w) - .37) < t * .42)
        for q in (-.78, -.56, .56, .78): g |= In & (np.abs(u - q - np.sign(q) * np.abs(w) * .55) < t * .36) & (np.abs(w) > .035) & (np.abs(w) < lid - t)
        g |= (np.abs(w) < t * .34) & (np.abs(u) > .40) & (np.abs(u) < .98); g |= (np.abs(u - .0) < t * .5) & (w > .6) & (w < 1.0) | (np.abs(u - .0) < t * .5) & (w < -.6) & (w > -1.0)
    y0, x0 = int(round(y)) - n // 2, int(round(x)) - n // 2; e = np.roll(np.roll(g, 1, 0), 1, 1) & ~g; c.lay(e, x0, y0, k, lit); c.lay(g, x0, y0, k, cut)
    if eye is not None: c.lay(np.hypot(u, w) < .17, x0, y0, eye, 4)
def column(c, x, foot, w, h, seed, k='stone', z=.5, broken=True, base=0., drums=22, moss=.15, cap=False):
    """A round column in drums on a square foot."""
    r = R(seed); c.begin(z); w = int(w) | 1; q = (np.arange(w) - w // 2) / (w / 2); nz = np.sqrt(np.clip(1 - q * q, 0, 1)); v = tone(q * K.SUN[0] - .2 * K.SUN[1] + nz * K.SUN[2]) + base; v = np.round(v * 2) / 2; y = foot - 11; top = foot - h
    while y > top:
        d = min(int(drums * r.uniform(.85, 1.15)), y - top); m = np.ones((d, w), bool); V = np.repeat(v[None], d, 0).copy(); V[0] += .8; V[-1] -= 1.2
        for f in range(3, w - 3, 6): V[2:-2, f] -= .8
        if y - d <= top and broken: 
            e = (np.interp(np.arange(w), [0, w * .3, w * .55, w * .8, w], [2, 9, 4, 12, 7]) + r.integers(-1, 2, w)).astype(int); m &= np.arange(d)[:, None] >= e[None]; lip = m & (np.arange(d)[:, None] < e[None] + 3); V[lip] = 4.4
        c.lay(m, x - w // 2, y - d, k, V, 1.); y -= d
    c.block(x - w * .66, foot - 12, w * 1.32, 7, k, 3.3 + base, r); c.block(x - w * .8, foot - 6, w * 1.6, 8, k, 3. + base, r)
    if cap: c.block(x - w * .62, top - 6, w * 1.24, 7, k, 3.4 + base, r); c.block(x - w * .78, top - 13, w * 1.56, 8, k, 3.6 + base, r)
    mossy(c, (x - w, top - 16, x + w, foot + 3), seed + 3, moss, cy=8, cx=9); c.end(0)
def halfarch(c, x, foot, w, h, seed, k='stone', z=.5, side=1, course=14, moss=.18, base=3., far=.62, sgn=True):
    """One leg of a fallen arch with the first of its wedge stones still leaning out over nothing."""
    r = R(seed); c.begin(z); n = int(h / course)
    for j in range(n):
        y = foot - (j + 1) * course; o = w * .5 if j % 2 else w * .36
        c.block(x, y, o - 1, course - 1, k, base + r.choice([-.3, 0, .3]), r); c.block(x + o, y, w - o, course - 1, k, base + r.choice([-.3, 0, .2]), r)
    c.block(x - 4, foot - 8, w + 8, 10, k, base + .2, r); yb = foot - n * course; c.block(x - 4, yb - 7, w + 8, 8, k, base + .4, r); yb -= 7; Rin = w * 1.55; cx = x + (w + Rin if side > 0 else -Rin); m = 9; 
    for i in range(int(m * far)):
        a, b = [np.pi / 2 * q / m + .012 * s for q, s in ((i, 1), (i + 1, -1))]; f = lambda t, R_: (cx - side * np.cos(t) * R_, yb - np.sin(t) * R_ * .98); Ro = Rin + w * .82; pts = [f(a, Rin), f(b, Rin), f(b, Ro), f(a, Ro)]; tn = base + r.choice([-.3, 0, .3]) + (.3 if side > 0 else -.2)
        q = np.array(pts); g = q.mean(0); c.shape(pts, k, tn - .9, 1.); inn = g + (q - g) * .86; c.shape(inn, k, tn + .7); c.shape(g + (q - g) * .72, k, tn)
    if sgn: a = np.pi / 2 * 2.5 / m; q = f((a), Rin + w * .41); sign(c, q[0], q[1], w * .27, k)
    mossy(c, (x - w * 2, yb - Rin * 1.6, x + w * 4, foot + 4), seed + 9, moss, cy=9, cx=13); c.end(0)
def fallen(c, x, y, s, seed, k='stone', z=.2, n=3, base=3., sgn=False, moss=.2):
    """Stones that came down and stayed."""
    r = R(seed)
    for i in range(n):
        c.begin(z); w, h = s * r.uniform(.9, 1.5), s * r.uniform(.6, .85); px, py = x + i * s * 1.05 + r.uniform(-3, 3), y + r.uniform(-.2, .2) * s; a = r.uniform(-.28, .28); ca, sa = np.cos(a), np.sin(a); q = lambda u, v: (px + u * ca - v * sa, py - h / 2 + u * sa + v * ca); top = h * .42
        F = [q(-w / 2, -h / 2 + top * .5), q(w / 2, -h / 2 + top * .5), q(w / 2, h / 2), q(-w / 2, h / 2)]; T = [q(-w / 2, -h / 2 + top * .5), q(-w / 2 + top * .6, -h / 2 - top * .5), q(w / 2 + top * .5, -h / 2 - top * .5), q(w / 2, -h / 2 + top * .5)]; S = [q(w / 2, -h / 2 + top * .5), q(w / 2 + top * .5, -h / 2 - top * .5), q(w / 2 + top * .5, h / 2 - top * .7), q(w / 2, h / 2)]
        c.shape(F, k, base - .1, 1.); c.shape(S, k, base - 1.2, 1.); c.shape(T, k, base + 1.1, 1.)
        for A, B in ((T[0], T[3]),): c.tube([A, B], 1.2, 1.2, k, 1.2, line=None)
        if sgn and i == 0: sign(c, *q(0, h * .16), s * .32, k)
        mossy(c, (px - w, py - h * 2, px + w, py + h), seed + i, moss, cy=6, cx=9); c.end(0)
def fern(c, x, y, L, seed, z=.1, n=7, k='fern', base=0., line=0, spread=1.35):
    """Fronds that rise and fall over, pairs of leaflets getting shorter to the tip."""
    r = R(seed); A = np.linspace(-spread, spread, n) + r.uniform(-.08, .08, n); o = np.argsort(-np.abs(A) * 0 + r.random(n) * .5 - (1 - np.abs(A) / spread) * .6); c.begin(z)
    for i in o[::-1]:
        a = A[i]; l = L * r.uniform(.8, 1.1) * (1.05 - .15 * abs(a)); tip = (x + np.sin(a) * l * 1.05, y - np.cos(a) * l * .78 + abs(a) * l * .20); P = bez([(x + a * 3, y), (x + np.sin(a) * l * .42, y - l * .86 * np.cos(a * .55)), tip], 26); D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-9; sh = base + (-.75 if i % 2 else 0) + (.35 if a * K.SUN[0] > 0 else -.15)
        st = max(1, int(26 / (l / 5.0)))
        for j in range(3, 26, st):
            u = j / 25; ll = L * .23 * np.sin(np.pi * min(1, u * .86 + .12)) ** .8 + 1.2
            for s in (-1, 1): N = np.array([-D[j, 1], D[j, 0]]) * s; e = P[j] + N * ll + D[j] * ll * .75; w = max(1.3, L * .05); c.shape([P[j] - D[j] * w, P[j] + D[j] * w, e], k, 3.1 + sh + (.75 if N @ K.SUN[:2] > 0 else -.45), .9)
        c.tube(P, 2.2, 1., k, sh + .5, line=None)
    c.end(line)
def tuft(c, x, y, L, seed, z=.1, n=6, k='grass', base=0., line=0):
    r = R(seed); c.begin(z)
    for i in range(n): a = (i / (n - 1) - .5) * 1.5 + r.uniform(-.1, .1); l = L * r.uniform(.7, 1.1); P = bez([(x + (i - n / 2) * 1.6, y), (x + (i - n / 2) * 1.6 + a * l * .3, y - l * .7), (x + (i - n / 2) * 1.6 + a * l, y - l)], 12); c.tube(P, 3., 1., k, base + (.4 if i % 2 else -.5), line=.8)
    c.end(line)
EYES = dict(amber=('f8d070', 'fff4c8'), jade=('8ee8b0', 'e8ffe8'), rose=('f0a0b0', 'ffe8ea'), sky=('9cd4f0', 'eefaff'), pale=('e8ecc8', 'ffffff'))
def eyes(c, x, y, S, gap, col, look=0, shut=False):
    """A small pair looking out: round, no body, no brows."""
    a, b = [rgb(q) for q in EYES[col]]; ink = rgb('141a24')
    for s in (-1, 1):
        cx = int(round(x + s * gap / 2)); cy = int(round(y)); h = int(np.ceil(S / 2)) + 1; Y, X = np.mgrid[-h:h + 1, -h:h + 1]; d = np.hypot(X + (.5 if S % 2 == 0 else 0), (Y + (.5 if S % 2 == 0 else 0)) * (.92 if not shut else 2.2))
        for yy in range(-h, h + 1):
            for xx in range(-h, h + 1):
                q = d[yy + h, xx + h]; p = (cy + yy, cx + xx)
                if not (0 <= p[0] < c.h and 0 <= p[1] < c.w): continue
                if q <= S / 2: col_ = ink if (not shut and abs(xx + (.5 if S % 2 == 0 else 0) - look) < max(.6, S * .14) and abs(yy) < S * .42) else (b if yy < 0 and xx < look else a); c.hot[p][:3] = col_; c.hot[p][3] = 255
def bush(c, x, foot, w, h, seed, z=.15, k='leaf2', size=6., base=0., pairs=(), line=0, berries=None):
    """A bush in clumps. pairs: (dx, up, size, gap, colour, look) eyes in the dark between the clumps."""
    r = R(seed); c.begin(z); c.leaves(x, foot - h * .45, w * .5, h * .5, k, size, seed, base - .7, low=1.1, line=.8)
    n = max(3, int(w / (h * .5))); o = [(x + (i / (n - 1) - .5) * w * .78, foot - h * (.30 + .34 * np.sin(np.pi * (i + .5) / n)) + r.uniform(-3, 3), h * r.uniform(.30, .40)) for i in range(n)]
    for i, (a, b, q) in enumerate(sorted(o, key=lambda t: t[1])): c.leaves(a, b, q * 1.15, q, k, size, seed * 5 + i, base, low=1.6, line=.8, fill=1.35)
    for dx, up, S, gap, col, look in pairs:
        W, H = gap + S * 2.4, S * 2.3; Y, X = np.mgrid[:int(H) + 1, :int(W) + 1]; m = ((X - W / 2) / (W / 2)) ** 2 + ((Y - H / 2) / (H / 2)) ** 2 < 1; c.lay(m, x + dx - W / 2, foot - up - H / 2, k, .4)
    for dx, up, S, gap, col, look in pairs:
        for q in (-1, 1): c.leaves(x + dx + q * (gap / 2 + S * 1.5), foot - up + S * 1.0, S * 1.0, S * .7, k, size, seed + int(dx) + q, base + .1, low=1.2, line=.8)
    c.end(line)
    for dx, up, S, gap, col, look in pairs: eyes(c, x + dx, foot - up, S, gap, col, look)
def vines(c, x, y, L, seed, z=.2, k='moss', n=1, base=0., line=0, leaf=4.):
    """Ivy hanging down."""
    r = R(seed); c.begin(z)
    for i in range(n):
        l = L * r.uniform(.6, 1.1); a = x + i * 9 + r.uniform(-3, 3); P = smooth([(a, y), (a + r.uniform(-4, 4), y + l * .5), (a + r.uniform(-5, 5), y + l)], 30); c.tube(P, 1.6, 1., k, -.6, line=None)
        for j in range(2, 30, max(2, int(30 / (l / 5.2)))): s = 1 if j % 2 else -1; p = P[j]; t = leaf * (1.1 - .5 * j / 30); c.shape([(p[0], p[1] - 1), (p[0] + s * t, p[1] - t * .35), (p[0] + s * t * 1.15, p[1] + t * .55), (p[0] + s * t * .3, p[1] + t * .9)], k, 3.2 + base + (.6 if s * K.SUN[0] > 0 else -.5), .8)
    c.end(line)
def lantern(c, x, y, S=1., z=.15, rope=60, glow=True):
    """An iron lantern with panes; (x, y) is its middle."""
    c.begin(z); c.tube([(x, y - rope), (x, y - 13 * S)], 1.6, 1.6, 'metal', -.6, line=None); q = lambda *p: [(x + a * S, y + b * S) for a, b in p]
    c.shape(q((-10, -9), (10, -9), (8, 13), (-8, 13)), 'metal', 1.); c.shape(q((-8, -8), (8, -8), (6.4, 12), (-6.4, 12)), 'bone', 4.6)
    c.shape(q((-12, -8), (0, -17), (12, -8)), 'metal', lambda X, Y: np.where(X < x, 3.4, 2.)); c.shape(q((-10, 12), (10, 12), (7, 17), (-7, 17)), 'metal', 2.4); c.shape(q((-1, -8), (1, -8), (1, 12), (-1, 12)), 'metal', 1.4); c.end(0)
    n = int(13 * S); Y, X = np.mgrid[-n:n + 1, -n:n + 1]; hot = [rgb(t) for t in ('f8b850', 'fcdc80', 'fff8d8')]
    for yy in range(-n, n + 1):
        for xx in range(-n, n + 1):
            p = (int(y + yy), int(x + xx)); 
            if 0 <= p[0] < c.h and 0 <= p[1] < c.w and c.own[p] and c.r[p] == c.ramp('bone') and c.v[p] > 3: d = np.hypot(xx * 1.2, (yy - 3 * S)) / S; c.hot[p][:3] = hot[2] if d < 4 else hot[1] if d < 7.5 else hot[0]; c.hot[p][3] = 255
def shroom(c, x, y, S, seed, k='flower', z=.1, n=3):
    r = R(seed); c.begin(z)
    for i in range(n): a, h, w = x + (i - n / 2) * S * 1.5, S * r.uniform(1., 1.7), S * r.uniform(.8, 1.2); c.shape([(a - 1.2, y), (a + 1.4, y), (a + 1, y - h), (a - 1, y - h)], 'bone', 3.6); c.shape([(a + np.cos(t) * w, y - h + (np.sin(t) * w * .85 if np.sin(t) < 0 else 1)) for t in np.linspace(np.pi, 2 * np.pi, 12)], k, lambda X, Y, a=a, w=w: np.where(X < a - w * .1, 4, 2.7), .8)
    c.end(0)
def ground(c, y0, seed, k='grass', hor=380, vx=640, base=2.7, z0=.75, slabs=None, big=1.):
    """Open ground: one calm tone with a few large patches, and flat stones laid toward the far end."""
    r = R(seed); H = c.h - y0; Y, X = np.mgrid[y0:c.h, :c.w]; s = (Y - hor) / (570 - hor); u = (X - vx) / s; w = 260 / s; n = noise(900, 900, 34, 62, seed); a = nd.map_coordinates(n, [np.clip(w * .8, 0, 899), np.clip(u * .32 + 450, 0, 899)], order=1); v = np.where(a > .42, base + .9, np.where(a < -.5, base - .8, base)); c.begin(.3); c.lay(np.ones((H, c.w), bool), 0, y0, k, v); c.z[y0:] = np.interp(np.arange(y0, c.h), [y0, 570, c.h], [z0, .12, 0])[:, None]
    if slabs:
        kk, cover, course = slabs[:3]; dk = slabs[3] if len(slabs) > 3 else 0; ys = [y0 + 2]; 
        while ys[-1] < c.h: ys.append(ys[-1] + max(4, course * big * (ys[-1] - hor + 14) / (570 - hor)))
        for j in range(len(ys) - 1):
            yt, yb = ys[j], ys[j + 1]; q = -760 + (j % 2) * 40 + r.uniform(-20, 20)
            while q < 760:
                bw = course * big * r.uniform(2.3, 3.7); st, sb = (yt - hor) / (570 - hor), (yb - hor) / (570 - hor); m = q + bw / 2
                if cover(m, (yt + yb) / 2, r):
                    g = 1.6; P = [(vx + (q + g) * st, yt + .6), (vx + (q + bw - g) * st, yt + .6), (vx + (q + bw - g) * sb, yb - 1.4), (vx + (q + g) * sb, yb - 1.4)]; P = [(a + r.uniform(-1.2, 1.2), b + r.uniform(-.5, .5)) for a, b in P]; t = 3. + dk + r.choice([-.5, 0, 0, 0, .5]); c.own[:] = False
                    if yb - yt > 7: c.shape([(a, b + 1.8) for a, b in P], kk, 1.1)
                    c.shape(P, kk, t + .95); c.shape([(P[0][0] + 1.4, P[0][1] + 1.2), (P[1][0] - .4, P[1][1] + 1.2), (P[2][0] - .6, P[2][1]), (P[3][0] + 1.6, P[3][1])], kk, t)
                    if r.random() < .2 and yb - yt > 10: a, b = P[0][0] + (P[1][0] - P[0][0]) * r.uniform(.2, .8), yt + 1; p = [(a, b)]; [p.append((p[-1][0] + r.uniform(-5, 5), p[-1][1] + (yb - yt) * .24)) for _ in range(int(r.integers(2, 4)))]; c.tube(p, 1.3, 1.1, kk, -1.2, line=None)
                    if r.random() < .34: mossy(c, (P[3][0] - 2, yt, P[2][0] + 2, yb), int(r.integers(9999)), .02, 'moss' if k == 'dirt' else k, cy=5, cx=14)
                q += bw
        c.z[y0:] = np.interp(np.arange(y0, c.h), [y0, 570, c.h], [z0, .12, 0])[:, None]
if __name__ == '__main__':
    c = Canvas(760, 420); 
    tree(c, 110, 380, 74, 3, 14, branches=((250, 90, -50, 22), (300, -80, -60, 20)), top=40); crown(c, 130, 50, 110, 46, 4, .2); column(c, 260, 385, 27, 120, 5); halfarch(c, 330, 385, 40, 98, 6); fallen(c, 420, 392, 30, 7, sgn=True, n=2); fern(c, 230, 405, 44, 8); fern(c, 560, 405, 34, 9)
    bush(c, 620, 390, 130, 62, 10, pairs=((-26, 34, 6, 12, 'amber', 0), (24, 22, 5, 9, 'rose', 1))); tuft(c, 500, 400, 20, 3); lantern(c, 500, 120, 1.2); vines(c, 560, 60, 80, 4, n=3); shroom(c, 520, 400, 6, 2); ghost(c, 700, 330, 26, 4, .8); stones(c, 560, 130, 130, 100, 4, top=lambda u: 1 - .5 * u); sign(c, 610, 190, 34)
    b = np.zeros((420, 760, 4), np.uint8); b[...] = (150, 170, 160, 255); Image.fromarray(over(b, c.finish())).convert('RGB').resize((1520, 840), 0).save('/tmp/things.png')
