"""The hand pass over the dots: sky, leaves, ivy, grass, stars on the banners, window bars, the gate's grille, and a last clean."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from todots import *
from PIL import Image, ImageDraw
PANE = dict(evening=DUSK['gold'], night=DUSK['gold'], morning=hx('1a2a48 22365c 2c4874 3a5c8c 5880ac 86a8c8 c0d8e6'))
STAMP = dict(big=['.##..', '####.', '#####', '.####', '..##.'], leaf=['.###', '####', '###.'], mid=['.##', '###', '##.'], small=['##', '##'], tiny=['.#', '##'])
STAMP = {k: np.array([[c == '#' for c in r] for r in v]) for k, v in STAMP.items()}
def dab(o, z, y, x, st, col, who=None, mark=None, tag=0, flip=False):
    """One stamp of a colour, only over things that stand behind it."""
    q = st[:, ::-1] if flip else st; h, w = q.shape; y0, x0 = int(y) - h // 2, int(x) - w // 2
    for j in range(h):
        for i in range(w):
            a, b = y0 + j, x0 + i
            if q[j, i] and 0 <= a < H and 0 <= b < W and z[0][a, b] >= z[1] - .6: o[a, b] = col
            else: continue
            if mark is not None: mark[a, b] = tag
def foliage(o, D, m, ramp, glow, seed, d, tone=None, spill=True, dark=1.3):
    """Leaves laid dab by dab, the dark ones first: size by how near they are."""
    if m.sum() < 3: return
    r = np.random.default_rng(seed); cool, warm = D['cool'], D['warm']; y = D['y']; yy = float(np.median(y[m])); kinds, gap_ = (('big', 'leaf'), 4.) if d > 45 else (('leaf', 'mid'), 3.) if d > 28 else (('mid', 'small'), 2.2) if d > 15 else (('small', 'tiny'), 1.8)
    t0 = cool + D['add'] if tone is None else tone; k = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); base = np.clip(np.round(t0[m] - dark), 0, 2).astype(int); o[m] = ramp[base]; area_ = nd.binary_dilation(m, iterations=1 if spill else 0) if spill else m; P = []
    for a in np.arange(0, H, gap_):
        for b in np.arange(0, W, gap_):
            u, v = int(a + r.uniform(0, gap_)), int(b + r.uniform(0, gap_))
            if u < H and v < W and area_[u, v]: s, t = k[0][u, v], k[1][u, v]; P.append((t0[s, t] + r.choice([-.7, -.2, 0, .2, .55]), warm[s, t], u, v, r.integers(2), r.integers(2)))
    P.sort(key=lambda q: q[0]); 
    for t, w, u, v, f, g in P:
        hot = w > max(1.5, t * .9); c = glow[int(np.clip(round(w - 1.4), 0, len(glow) - 1))] if hot else ramp[int(np.clip(round(t), 0, len(ramp) - 1))]; dab(o, (y, yy), u, v, STAMP[kinds[f]], c, flip=bool(g))
def sky(o, m, hour='evening', seed=5, stars=True):
    """Bands of evening, a dither only where two meet, a few clouds lit from the sun's side, first stars and a thin moon."""
    B = dict(evening=hx('1c1f4a 2b2a5e 41346f 5d3f7e 7f4c86 a45d86 c8747f e39277 f3b57c'), morning=hx('5f93c8 74a6d4 8cb9dd a5cae4 bfdaea d6e6ea ebeedd f7efd0'), night=hx('0b0f26 10163300 151d40 1b264d 233059 2c3a63'.replace('10163300', '101633')))[hour]
    Y, X = np.mgrid[:H, :W]; v = np.clip((Y + 10) / 330, 0, .999) ** (.92 if hour != 'night' else 1.2) * len(B); f = v - np.floor(v); by = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]; i = np.floor(v) + ((f - .72) / .28 > by); c = B[np.clip(i, 0, len(B) - 1).astype(int)]
    r = np.random.default_rng(seed)
    if hour != 'morning' and stars:
        for _ in range(46 if hour == 'evening' else 120):
            a, b = int(r.uniform(4, 190 if hour == 'evening' else 300)), int(r.uniform(3, W - 3)); c[a, b] = hx('e8dcf0 b8a8d8')[r.integers(2)]
            if r.random() < .14: c[a - 1:a + 2, b] = c[a, b - 1:b + 2] = hx('b8a8d8'); c[a, b] = hx('fffbe8')
        q = np.hypot(Y - 132, X - 118) < 11; q2 = np.hypot(Y - 128, X - 123) < 10; c[q & ~q2] = hx('fbeec0')
    T = dict(evening=[('6a3f78', '8f4f80', 'c8707c', 'f6b98a'), ('57386f', '774680', 'a85c80', 'dd8a7c')], morning=[('a8bfd8', 'cddcea', 'f0f2ee', 'fffdf2'), ('a0bbd8', 'c0d4e6', 'e4ebee', 'fbf8ec')], night=[('1a2448', '232f58', '32416c', '4a5a84'), ('161f42', '1e294f', '2a3862', '3c4b76')])[hour]
    for cx, cy, s, k in ((212, 92, 1.0, 1), (318, 150, .8, 1), (30, 205, 1.1, 0), (205, 214, 1.25, 0), (385, 118, .9, 1), (455, 232, 1.2, 0), (120, 40, .8, 1), (300, 34, 1.1, 1)): cloud(c, cx, cy, s, [hx(q)[0] for q in T[k]], int(cx * 7 + cy))
    o[m] = c[m]
def cloud(c, cx, cy, s, T, seed):
    """Lobes on a flat foot: a lit rim towards the sun, a middle, a shaded belly."""
    r = np.random.default_rng(seed); Y, X = np.mgrid[:H, :W]; w = 34 * s; L = []; x = -w
    while x < w: h = (1 - (x / w) ** 2) ** .6; q = r.uniform(5, 9) * s * (.55 + h * .8); L.append((cx + x, cy - h * r.uniform(3, 8) * s, q)); x += q * r.uniform(.8, 1.15)
    foot = cy + 3 * s; m = np.zeros((H, W), bool)
    for a, b, q in L: m |= np.hypot(X - a, (Y - b) * 1.12) < q
    m &= Y <= foot + np.round(1.2 * np.sin(X / 7. + cx)); sh = lambda n, a: np.roll(n, a, (0, 1)); k = np.full((H, W), 1); e = max(2, round(2.4 * s)); inn = m & sh(m, (e, e)); k[m & ~inn] = 3; k[inn & ~(sh(m, (e * 3, e * 2)))] = 2; low = m & ~sh(m, (-round(3 * s), 0)); k[low] = 0; k[(k == 3) & (Y > foot - 4 * s) & (X > cx)] = 1
    for a, b, q in L[1:-1]:  # the lobes in front catch a little light too
        d = np.hypot(X - a, (Y - b - q * .5) * 1.12); g = m & (np.abs(d - q * .62) < .8) & (X < a) & (Y < b + q * .3) & (k == 1); k[g] = 2
    for i in range(4): c[m & (k == i)] = T[i]
def star(o, cx, cy, r, cols, m):
    im = Image.new('L', (W, H)); a = np.arange(10) * np.pi / 5 - np.pi / 2; q = np.where(np.arange(10) % 2, r * .45, r); ImageDraw.Draw(im).polygon([(cx + k * np.cos(t), cy + k * np.sin(t)) for k, t in zip(q, a)], fill=255); s = (np.array(im) > 0) & m; X = np.mgrid[:H, :W][1]; o[s] = np.where((X[s] < cx + .5)[:, None], cols[1], cols[0])
def details(o, D):
    P, ids, p, y = D['P'], D['id'], D['p'], D['y']; cool = D['cool']
    for i, a in P.items():
        m = ids == i
        if not m.any(): continue
        ys, xs = np.where(m); d = F / np.median(y[m])
        if a['mat'] == 'banner':
            O, u = np.array(a['o']), np.array(a['u']); s = (p[..., 0] - O[0]) * u[0] + (p[..., 1] - O[1]) * u[1]; q = (s - a['s'][0]) / (a['s'][1] - a['s'][0]); v = (a['z'][1] - p[..., 2]) / (a['z'][1] - a['z'][0]); L = m & (cool > 3); g = RAMP['gold']; rim = m & ((q < 1.5 / max(4, xs.max() - xs.min())) | (q > 1 - 1.5 / max(4, xs.max() - xs.min())))
            o[rim] = np.where(L[rim][:, None], g[3], g[1]); k = m & (np.abs(q - .5) < .16) & (np.abs(v - .42) < .1)
            if k.any(): cy, cx = [t.mean() for t in np.where(k)]; r = min((xs.max() - xs.min()) * .34, 8); lt = cool[k].mean() > 3; star(o, round(cx) + .0, round(cy) + .0, r, (g[3], g[5]) if lt else (g[1], g[2]), m)
        if a['mat'] == 'pane':
            h_, w_ = ys.max() - ys.min() + 1, xs.max() - xs.min() + 1; g = PANE[D['hour']]; o[m] = g[4]; q = m & (np.mgrid[:H, :W][0] < ys.min() + h_ * .35); o[q] = g[3]; b = m & (np.mgrid[:H, :W][0] > ys.min() + h_ * .7); o[b] = g[5]
            if w_ >= 5: o[ys.min():ys.max() + 1, int(round((xs.min() + xs.max()) / 2))][m[ys.min():ys.max() + 1, int(round((xs.min() + xs.max()) / 2))]] = hx('6e3f2e')[0]; r_ = int(ys.min() + h_ * .5); o[r_, xs.min():xs.max() + 1][m[r_, xs.min():xs.max() + 1]] = hx('6e3f2e')[0]
        if a['mat'] == 'lamp': g = PANE[D['hour']]; o[m] = g[5]; e = m & ~nd.binary_erosion(m); o[e] = g[4] if d > 14 else g[5]
        if a['mat'] == 'court':
            Y, X = np.mgrid[:H, :W]; cx, cy = xs.mean(), ys.max() - 2; t = 1 - np.hypot((X - cx) / 24, (Y - cy) / 46); by = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]; v = np.clip(t * 4.6 + .9, 0, 4.99); k = np.floor(v) + ((v - np.floor(v) - .7) / .3 > by); g = hx('b4603c d98444 f2ac52 fccb68 ffe594 fff6c8') if D['hour'] != 'morning' else hx('7f98ae 9cb2c0 bccaca d8dccc ece8d0 f8f2dc'); o[m] = g[np.clip(k, 0, 5).astype(int)][m]
def line(o, z, a, b, col, m=None):
    (x0, y0), (x1, y1) = a, b; n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for t in np.linspace(0, 1, n + 1):
        i, j = int(np.floor(x0 + (x1 - x0) * t)), int(np.floor(y0 + (y1 - y0) * t))
        if 0 <= i < W and 0 <= j < H and (m is None or m[j, i]): o[j, i] = col
def grille(o, D):
    """The raised grille in the arch, bar by bar."""
    ids, P = D['id'], D['P']; inn = np.isin(ids, [k for k, a in P.items() if a['mat'] == 'court' or a['name'] in ('gatehouse',)]) & (D['p'][..., 1] > 28.4); w, sp = 2.25, BASE + 3.
    for s in np.arange(-1.8, 2, .6):
        top = sp + np.sqrt(max(0, w * w - s * s)); a = at(s, .2); lo = sp + (.55 if CAM['view'] == 'front' else 1.25); q = spot(a[0], a[1], top), spot(a[0], a[1], lo); line(o, None, *q, hx('2a2434')[0], inn); c = spot(a[0], a[1], lo); line(o, None, c, (c[0], c[1] + 1), hx('5c4a50')[0], inn)
    for z in (sp + .75, sp + 1.35): b = np.sqrt(max(0, w * w - (z - sp) ** 2)) if z > sp else w; c, e = at(-b, .2), at(b, .2); line(o, None, spot(*c, z), spot(*e, z), hx('2a2434')[0], inn)
def ivy(o, D, seed=9):
    """Ivy up a few walls: reaches higher in some places, hangs in tails."""
    P, ids, p = D['P'], D['id'], D['p']
    for i, a in P.items():
        if a['name'] not in ('gate tower left', 'corner right', 'wall left', 'end post', 'low wall 1', 'low wall 0', 'corner left', 'wall right', 'gate tower right foot'): continue
        m = ids == i
        if m.sum() < 30: continue
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; d = F / np.median(y[m])
        s = np.arctan2(y - a['c'][1], x - a['c'][0]) * a['r'][1] if a['kind'] == 'round' else (x - a['o'][0]) * a['u'][0] + (y - a['o'][1]) * a['u'][1]
        k = .55 if d > 20 else .75; cl = np.floor(s / k); hi = {'gate tower left': 3.6, 'corner right': 6.5, 'wall left': 3.4, 'end post': .4, 'low wall 1': .5, 'low wall 0': .35, 'corner left': 5., 'wall right': 3., 'gate tower right foot': 1.}[a['name']]; bot = z[m].min(); reach = hi * np.clip(np.sin(s * 1.1 + i) * .55 + .35 + (hsh(cl, i) - .4) * .9, 0, 1); g = m & (z - max(bot, 0) < reach)
        if a['name'] in ('corner right',): g &= s < np.median(s[m]) + 9
        if g.sum() < 6: continue
        foliage(o, D, g, RAMP['leaf'], GLOW['grass'], seed + i, max(d * .9, 13), tone=D['cool'] - .5, spill=False, dark=1.)
TUFT = [np.array([[c == '#' for c in r] for r in v]) for v in (['#.#', '.#.'], ['#..#', '#.#.', '.##.'], ['..#..', '#.#.#', '.###.', '.##..'], ['...#...', '#..#..#', '.#.##.#', '.#####.', '..###..'], ['....#....', '.#..##..#', '..#.##.#.', '#.#####.#', '.#######.', '..#####..'])]
def grass(o, D, seed=3):
    """Tufts, thicker at the road's edge and round the feet of things, with a few small flowers."""
    P, ids, p, y = D['P'], D['id'], D['p'], D['y']; land_ = [k for k, a in P.items() if a['mat'] == 'land'][0]; g = (ids == land_) & ~D['road']; r = np.random.default_rng(seed); edge = nd.binary_dilation(D['road'], iterations=3) & g; foot = nd.binary_dilation((ids != land_) & (ids > 0), iterations=3) & g; cool, warm = D['cool'], D['warm']; Q = []
    for j in range(150, H):
        for i in range(W):
            if not g[j, i]: continue
            d = F / y[j, i]; dens = .011 if d > 40 else .020 if d > 22 else .038
            if edge[j, i]: dens *= 5 if d > 40 else 3.2
            elif foot[j, i]: dens *= 2.6
            else: dens *= .4 + 1.5 * (np.sin(p[j, i, 0] * 1.7 + 2) * np.sin(p[j, i, 1] * 1.1) > .1)
            if r.random() < dens: Q.append((j, i, d, r.random(), r.integers(2)))
    for j, i, d, t, f in Q:
        n = min(4, int(max(0, (d - 9) / 13)) + (t > .75)); c0 = cool[j, i]; lift = -1. if t < .5 else .75; w = warm[j, i]; hot = w > max(1.2, c0 * .75); c = GLOW['grass'][int(np.clip(round(w - 1 + (lift > 0)), 0, 4))] if hot else RAMP['grass'][int(np.clip(round(c0 + lift), 1, 6))]; q = TUFT[n]; dab(o, (y, y[j, i]), j - q.shape[0] // 2, i, q, c, flip=bool(f))
        if d > 22 and .60 < t < .635 and c0 > 1.8:
            fc = hx(('fbeec0', 'e88a7c', 'c9a4dc')[(i // 37 + j // 23) % 3])[0]; a = max(1, j - q.shape[0]); s = 2 if d > 45 else 1
            if D['hour'] == 'night': fc = np.round(fc * [.5, .6, .85])
            dab(o, (y, y[j, i]), a, i, np.ones((2, 2), bool) if s == 2 else np.array([[1, 1]], bool), fc); s == 2 and dab(o, (y, y[j, i]), a + 1, i + 5, np.array([[1, 1]], bool), fc)
def bunting(o, D):
    """Little flags and lamps on strings from tower to tower."""
    y = D['y']; X_ = lambda s, t, z: (*at(s, t), z); c0, c1 = at(-5.3, 1.5), at(5.3, 1.5); cr = at(13.6, .3); red, gold, cr_ = RAMP['red'], RAMP['gold'], hx('2a2038')[0]
    for a, b, sag, n in (((c0[0] + 2.15, c0[1] - .7, BASE + 8.1), (c1[0] - 2.2, c1[1] - .5, BASE + 8.1), 1.2, 12), ((c1[0] + 1.7, c1[1] - 1.7, BASE + 8.2), (cr[0] - 2.4, cr[1] - 1.8, BASE + 8.4), 2.0, 13)):
        P_ = [tuple(np.array(a) * (1 - t) + np.array(b) * t - np.array([0, 0, sag * 4 * t * (1 - t)])) for t in np.linspace(0, 1, 60)]; q = [spot(*v) for v in P_]
        for (u, v), w in zip(zip(q, q[1:]), P_): line(o, None, u, v, cr_, y > deep(np.array(w)) - .3)
        for i in range(1, n):
            k = int(i * 59 / n); u, v = q[k]; u, v = int(u), int(v) + 1; lit = i % 3 == 0; g = PANE[D['hour']]
            if lit: dab(o, (y, deep(np.array(P_[k]))), v + 1, u + 1, np.ones((3, 2), bool), g[5]); 
            else: r = red if i % 3 == 1 else gold; dab(o, (y, deep(np.array(P_[k]))), v + 1, u + 1, np.array([[1, 1, 1], [1, 1, 0], [0, 1, 0]], bool), r[3]); dab(o, (y, deep(np.array(P_[k]))), v, u, np.array([[1]], bool), r[4])
def clean(o, keep=None, t=26):
    """A dot by itself, unlike all eight round it, takes the colour of the side it's most like."""
    a = o.astype(int); c = (a[..., 0] << 16) | (a[..., 1] << 8) | a[..., 2]; same = np.zeros((H, W), int); 
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy or dx: same += np.roll(c, (dy, dx), (0, 1)) == c
    lone = same == 0
    if keep is not None: lone &= ~keep
    q = o.copy()
    for y, x in zip(*np.where(lone[1:-1, 1:-1])): nb = [o[y + 1 + b, x + 1 + a_] for b, a_ in ((0, -1), (0, 1), (-1, 0), (1, 0))]; q[y + 1, x + 1] = min(nb, key=lambda v: np.abs(v - o[y + 1, x + 1]).sum())
    return q
def finish(D, hour='evening', **k):
    """The whole hand pass. Leaves in D['who'] which thing every dot belongs to in the end, and in D['bare'] the sky with nothing in front."""
    hour_(hour); D['hour'] = hour; o = paint(D, **k); ids, P = D['id'], D['P']; s = ids == 0; bare_ = np.zeros((H, W, 3)); sky(bare_, np.ones((H, W), bool), hour); D['bare'] = bare_; o[s] = bare_[s]; who = ids.copy(); land_ = D['P_land']; ledge = [k_ for k_, a in P.items() if a['name'] == 'gatehouse'][0]
    def own(was, i): who[(o != was).any(-1)] = i
    details(o, D); CAM['view'] == 'front' and grille(o, D); ivy(o, D); was = o.copy(); grass(o, D); own(was, land_); was = o.copy(); bunting(o, D); own(was, ledge)
    for i, a in P.items():
        if a['mat'] in ('leaf', 'pine'): m = ids == i; was = o.copy(); foliage(o, D, m, RAMP['leaf'], GLOW['leaf'], i, F / max(1, np.median(D['y'][m])) if m.any() else 10, tone=None if a['mat'] == 'leaf' else D['cool'] - .7); own(was, i)
    D['who'] = who; return clean(o, keep=s)
def fewer(o, t=6.5):
    """Colours nobody could tell apart become one."""
    u, inv, n = np.unique(o.reshape(-1, 3), axis=0, return_inverse=True, return_counts=True); L = tolab(u); to = np.arange(len(u)); kept = []
    for i in np.argsort(-n):
        d = [np.sqrt(((L[i] - L[j]) ** 2).sum()) for j in kept]
        if kept and min(d) < t: to[i] = kept[int(np.argmin(d))]
        else: kept.append(i)
    return u[to][inv.ravel()].reshape(o.shape)
def tolab(c):
    c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92); x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / [.95047, 1, 1.08883]; f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
