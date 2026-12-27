"""The desert's parts that are set by hand: water that glints, a tent mended behind its jars, a rug, fire, a whirl of dust, walls that join on the grid, reeds, tufts, pebbles, and the drift round the old statue."""
import numpy as np
from repixel import *
from PIL import ImageDraw
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)])
SAND = [rgb(c) for c in 'a86c3c c88c50 dca560 ecbc74 f4cc88 fce0a4'.split()]           # dark to light; the ground's own tone is number 4
class C:
    def __init__(s, w, h): s.o = np.zeros((h, w, 4), np.uint8); s.w, s.h = w, h
    def put(s, m, c): s.o[m, :3] = rgb(c) if isinstance(c, str) else c; s.o[m, 3] = 255
    def poly(s, p): i = Image.new('1', (s.w, s.h)); ImageDraw.Draw(i).polygon([(float(a), float(b)) for a, b in p], fill=1); return np.array(i)
    def line(s, p, c, wide=1): i = Image.new('1', (s.w, s.h)); ImageDraw.Draw(i).line([(int(round(a)), int(round(b))) for a, b in p], fill=1, width=wide); s.put(np.array(i), c)
    def box(s, x0, y0, x1, y1, c): s.o[y0:y1, x0:x1, :3] = rgb(c); s.o[y0:y1, x0:x1, 3] = 255
    def over(s, o, x, y):
        h, w = o.shape[:2]; y0, x0, y1, x1 = max(0, y), max(0, x), min(s.h, y + h), min(s.w, x + w); q = o[y0 - y:y1 - y, x0 - x:x1 - x]; k = q[..., 3] > 0; s.o[y0:y1, x0:x1][k] = q[k]
    def edge(s, c, sun=None):
        m = s.o[..., 3] > 0; p = np.pad(m, 1); up, lf, dn, rt = ~p[:-2, 1:-1], ~p[1:-1, :-2], ~p[2:, 1:-1], ~p[1:-1, 2:]; e = m & (up | lf | dn | rt); s.put(e, c)
        if sun: s.put(e & (up | lf) & ~dn & ~rt, sun)
def grid(poly, per): p = np.array(poly) / per; return [tuple(q) for q in p]
def hills(h, w, cell, seed): r = np.random.default_rng(seed); g = r.uniform(-1, 1, (int(h / cell) + 5, int(w / cell) + 5)); Y, X = np.mgrid[:h, :w]; return nd.map_coordinates(g, [Y / cell + 1.5, X / cell + 1.5], order=3) * 1.35
# ---- water
def pond(pic, P, lilies):
    """Four frames. The bank: wet sand, then a lit lip. The deep part keeps the picture's shape."""
    per = 2.1; x0, y0 = 196, 276; W, H = 172, 146; a = pic.a[y0:y0 + int(H * per) + 2, x0:x0 + int(W * per) + 2].astype(float); f = a
    poly = P('600,512 660,512 700,545 780,545 815,585 850,582 930,590 962,625 948,662 945,700 912,738 885,785 910,815 953,835 955,872 922,900 925,945 880,985 850,1032 800,1043 735,1020 690,1027 640,1055 590,1055 530,1035 480,1010 430,975 415,920 385,885 378,840 350,800 355,700 390,655 430,640 490,628 520,605 570,592 590,550', 'a')
    big = C(W * 2, H * 2); pg = big.poly([((x - x0) / per * 2, (y - y0) / per * 2) for x, y in poly]); m = nd.gaussian_filter(pg.astype(float), 5)[::2, ::2] + hills(H, W, 8, 17) * .16 + hills(H, W, 4, 18) * .07 > .5; lb, z = nd.label(m); m = nd.binary_fill_holes(lb == 1 + int(np.argmax(nd.sum(m, lb, range(1, z + 1)))))
    blue = (f[..., 2] > f[..., 0] + 40); L = np.where(blue, f.mean(2), 0); num, den = nd.gaussian_filter(L, 7), nd.gaussian_filter(blue.astype(float), 7) + 1e-3; D = nd.zoom(num / den, (H / a.shape[0], W / a.shape[1]), order=1)[:H, :W]; D = np.pad(D, ((0, H - D.shape[0]), (0, W - D.shape[1])), mode='edge'); D = D + hills(H, W, 9, 4) * 5
    q1, q2 = np.quantile(D[m], [.36, .72]); d = nd.distance_transform_edt(m); T = ['28609c', '3072b0', '3c86c4', '64a8dc', 'a8d4ee', 'f0fafc']; F = []
    base = C(W, H); r3 = nd.binary_dilation(m, iterations=3); r2 = nd.binary_dilation(m, iterations=2); wet = hills(H, W, 7, 9)
    base.put(nd.binary_dilation(m, iterations=4) & (wet > -.1), 'ecbc74'); base.put(r3, 'c88c50'); base.put(r2, 'dca560'); base.put(nd.binary_dilation(m) , 'fce0a4')
    base.put(nd.binary_dilation(m) & ~np.roll(m, -1, 0) & np.roll(nd.binary_dilation(m), -2, 0) & (np.roll(m, 1, 0) == 0), 'a86c3c')
    base.put(m, T[1]); base.put(m & (D > q2) , T[2]); base.put(m & (D < q1) & (d > 7), T[0]); base.put(m & (d <= 5 + wet * 1.5), T[2]); base.put(m & (d <= 1.2), T[3]); top = m & ~np.roll(m, 1, 0); base.put(top | (np.roll(top, 1, 0) & m), '1f4c80')
    r = np.random.default_rng(12); G = []; ys, xs = np.where(m & (d > 4))
    while len(G) < 46:
        i = r.integers(len(ys)); y, x = ys[i], xs[i]
        if all(abs(x - g[0]) > 9 or abs(y - g[1]) > 4 for g in G): G.append((x, y, int(r.integers(2, 6)), int(r.integers(4)), r.random() < .3))
    for k in range(4):
        c = C(W, H); c.o = base.o.copy()
        for x, y, w, ph, bright in G:
            s = (k + ph) % 4; n = [w, w + 1, w - 1, 0][s]
            if n <= 0: continue
            q = np.zeros((H, W), bool); q[y, x - n // 2:x - n // 2 + n] = 1; c.put(q & m, T[3] if s != 1 else T[4] if not bright else T[5])
            if n > 3: q = np.zeros((H, W), bool); q[y + 1, x - n // 2 + 1:x - n // 2 + n - 1] = 1; c.put(q & m & (D < q2), T[2])
        for (o, x, y) in lilies: sh = (np.array(o)[..., 3] > 0); q = np.zeros((H, W), bool); q[y + 1:y + 1 + sh.shape[0], x + 1:x + 1 + sh.shape[1]] = sh; c.put(q & m, '1f4c80'); c.over(o, x, y)
        F.append(c.o)
    return F
def lily(w, h, seed):
    c = C(w + 2, h + 2); Y, X = np.mgrid[:c.h, :c.w]; cx, cy = c.w / 2 - .5, c.h / 2 - .5; an = np.arctan2((Y - cy) * w / h, X - cx); m = ((X - cx) / (w / 2)) ** 2 + ((Y - cy) / (h / 2)) ** 2 <= 1; m &= ~(np.abs(an + 1.0 + seed) < .34); c.put(m, '6ca83c'); c.put(m & (Y < cy) & (X < cx + 2), '98cc50'); c.put(m & ~np.roll(m, -1, 0), '2c5c34'); c.line([(cx, cy), (cx - w * .3, cy + h * .2)], '4a8838'); return c.o
def reeds(seed, n=9, h=34, tails=2):
    """Blades that stand from one foot, back ones darker; some carry a brown head."""
    r = np.random.default_rng(seed); w = 26; c = C(w + 8, h + 8); cx, fy = c.w / 2, c.h - 2; B = []
    for i in range(n): u = (i + .5) / n * 2 - 1; B.append((r.random(), u, h * (1 - .45 * abs(u)) * r.uniform(.72, 1.)))
    B.sort()
    for j, (z, u, l) in enumerate(B):
        k = min(2, int(j / len(B) * 3)); dk, md, lt = [('16383c', '1f5248', '2c6c54'), ('1c443e', '2c7454', '4c9c60'), ('1f4c3c', '3c8c50', '84c468')][k]; x0 = cx + u * 6; x1 = cx + u * w * .5 + r.uniform(-1, 1); pts = [(x0 + (x1 - x0) * t ** 1.6, fy - l * t) for t in np.linspace(0, 1, 8)]
        c.line([(x - 1, y) for x, y in pts[:-1]], dk); c.line([(x + 1, y) for x, y in pts[:-2]], dk); c.line(pts, md); c.line(pts[3:], lt)
        if j >= len(B) - tails and tails: x, y = pts[-1]; x, y = int(round(x)), int(round(y)); c.box(x - 1, y - 2, x + 2, y + 6, '4a2c20'); c.box(x - 1, y - 1, x + 1, y + 5, '8c5830'); c.box(x - 1, y - 1, x, y + 3, 'c08848'); c.box(x, y - 4, x + 1, y - 2, 'dcb868')
    return c.o
# ---- the rug, the fire, the lantern's kin
def rug():
    W, H = 58, 38; c = C(W, H); sk = lambda x, y: (x + 3 - y * .10, y)
    def q(x0, y0, x1, y1, col): c.put(c.poly([sk(x0, y0), sk(x1, y0), sk(x1 + 1, y1), sk(x0, y1)]), col)
    for x in range(5, 52, 2): c.line([sk(x, 1), sk(x, 3)], 'e2cda4' if x % 4 else 'bca083'); c.line([sk(x, 33), sk(x, 36)], 'e2cda4' if x % 4 else 'bca083')
    q(4, 3, 52, 33, '6c2428'); q(5, 4, 51, 32, 'a83c30'); q(7, 6, 49, 30, 'ecc078'); q(8, 7, 48, 29, '2c6c6c'); q(10, 9, 46, 27, 'c8503c'); 
    for i in range(8): x = 9 + i * 5; c.line([sk(x, 8), sk(x + 2, 8)], 'ecc078'); c.line([sk(x, 28), sk(x + 2, 28)], 'ecc078')
    for y in range(11, 27, 4): c.line([sk(9, y), sk(9, y + 1)], 'ecc078'); c.line([sk(47, y), sk(47, y + 1)], 'ecc078')
    for r_, col in ((13, '8c2c2c'), (11, 'ecc078'), (9, 'a83c30'), (6, '4a9a92'), (3, 'ecc078'), (1, 'a83c30')): c.put(c.poly([sk(28 - r_, 18), sk(28, 18 - r_ * .62), sk(28 + r_, 18), sk(28, 18 + r_ * .62)]), col)
    for x, y in ((13, 11), (43, 11), (13, 25), (43, 25)): c.put(c.poly([sk(x - 2, y), sk(x, y - 1), sk(x + 2, y), sk(x, y + 1)]), 'ecc078')
    c.line([sk(5, 32), sk(51, 32)], '6c2428'); return c.o
def flames(k):
    """One of four drawn flames: 30 wide, 36 tall, foot in the middle of the lowest row."""
    c = C(30, 36); T = [[(6, 34), (3, 27), (6, 20), (8, 24), (10, 13), (13, 18), (15, 3), (19, 14), (21, 9), (23, 20), (26, 22), (25, 30), (22, 34)], [(6, 34), (4, 26), (5, 16), (9, 23), (12, 9), (15, 16), (18, 5), (20, 17), (24, 14), (24, 23), (27, 27), (23, 34)], [(7, 34), (3, 29), (5, 22), (8, 19), (10, 23), (12, 14), (14, 7), (17, 12), (19, 2), (21, 15), (25, 18), (24, 26), (26, 30), (22, 34)], [(6, 34), (4, 28), (7, 21), (7, 12), (11, 20), (14, 11), (16, 6), (18, 15), (22, 11), (23, 21), (27, 24), (24, 32), (22, 34)]][k]
    m = c.poly(T); c.put(m, 'c8402c'); cx = [15, 16, 15, 15][k]
    for g, col in ((.78, 'ec7430'), (.56, 'fcb040'), (.34, 'fce080'), (.18, 'fffae0')): c.put(c.poly([(cx + (x - cx) * g, 34 + (y - 34) * g) for x, y in T]) & m, col)
    sp = [[(9, 8), (22, 4)], [(8, 11), (23, 8), (14, 2)], [(7, 14), (24, 11), (16, 0)], [(10, 5), (21, 6)]][k]
    for x, y in sp: c.box(x, y, x + 1, y + 1, 'fcb040')
    return c.o
def firering(ring, k):
    o = ring.copy(); c = C(o.shape[1] , o.shape[0] + 14); c.over(o, 0, 14); f = flames(k); cx = o.shape[1] // 2; c.over(f, cx - 15, 14 + int(o.shape[0] * .58) - 36); return c.o
def ring():
    """Stones round a bed of ash, four logs leaning together."""
    W, H = 66, 46; c = C(W, H); cx, cy = 33, 25; Y, X = np.mgrid[:H, :W]; e = lambda x, y, rx, ry: ((X + .5 - x) / rx) ** 2 + ((Y + .5 - y) / ry) ** 2 <= 1; c.put(e(cx, cy, 25, 14), '4c3838'); c.put(e(cx, cy + 1, 21, 10), '6c5048'); c.put(e(cx, cy + 1, 13, 6), 'a04c2c')
    r = np.random.default_rng(6); n = 13; St = sorted([(cy + np.sin(t) * 15, cx + np.cos(t) * 26, r.uniform(5.2, 6.8), r.uniform(4.6, 5.6), r.integers(3)) for t in np.arange(n) / n * 2 * np.pi + .2])
    def stone(y, x, rx, ry, k): t = [('38303a', '6c6068', '94868a', 'c0b2a8', 'e0d4c0'), ('38303a', '605660', '887c84', 'b0a49e', 'd4c8b8'), ('3c302c', '786458', 'a08c7c', 'ccb89c', 'ecdcbc')][k]; m = e(x, y, rx, ry); c.put(m, t[0]); i = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1); c.put(i, t[1]); c.put(i & e(x - 1, y - 1.2, rx - 1, ry - .8), t[2]); c.put(i & e(x - 1.4, y - 2, rx - 2, ry - 2), t[3]); c.put(i & e(x - 2.2, y - 2.8, 1.8, 1.1), t[4])
    for s in St:
        if s[0] < cy: stone(*s)
    for (x0, y0, x1, y1) in ((14, 22, 34, 19), (52, 21, 33, 19), (22, 34, 35, 20), (45, 34, 32, 20)):
        c.line([(x0, y0 + 1), (x1, y1 + 1)], '2c1818', 7); c.line([(x0, y0), (x1, y1)], '6c3c24', 5); c.line([(x0, y0 - 1), (x1, y1 - 1)], 'a0602c', 2); c.line([(x0 + (x1 - x0) * .5, y0 + (y1 - y0) * .5), (x1, y1)], 'dc7430', 2); m = e(x0, y0, 3, 2.8); c.put(m, '4a2818'); c.put(e(x0, y0, 2, 1.9), 'd8a060'); c.put(e(x0, y0, .8, .8), '8c5830')
    for s in St:
        if s[0] >= cy: stone(*s)
    return c.o
# ---- dust
def whirl(k, n=6):
    """A funnel seen from a little above: bands of dust that climb and turn. k: 0 to 5."""
    W, H = 104, 132; c = C(W, H); ph = k / n * 2 * np.pi; Y, X = np.mgrid[:H, :W]; tn = np.full((H, W), -1.); seedn = hills(64, 256, 5, 3)
    def rad(h): return 5 + 34 * h ** 1.7 + 3 * (1 - h) ** 6                                            # h: 0 at the ground, 1 at the mouth
    cxh = lambda h: W / 2 + 5 * np.sin(h * 4.2 + 1.2 + np.sin(ph) * .5)
    for h in np.linspace(0, 1, 260):
        y = H - 22 - h * 84; r = rad(h); cx = cxh(h)
        for back in ((1, 0) if h > .72 else (0,)):
            th = np.linspace(np.pi, 2 * np.pi, 220) if back else np.linspace(0, np.pi, 220); xx = np.round(cx + np.cos(th) * r).astype(int); yy = np.round(y + np.sin(th) * r * .34).astype(int); u = ((3 * th - ph + h * 15.) / (2 * np.pi)) % 1; un = np.minimum(u, 1 - u) * 2; v = seedn[(np.clip(h * 60, 0, 63)).astype(int), (un * 60).astype(int)] * .8 + .8 * np.sin(u * 2 * np.pi + h * 6); lit_ = -np.cos(th) * .9; val = 2.7 + v * .95 + lit_ * .7 - (1.2 if back else 0); ok = (xx >= 0) & (xx < W) & (yy >= 0) & (yy < H) & (v > -1.45); 
            if back: ok &= tn[np.clip(yy, 0, H - 1), np.clip(xx, 0, W - 1)] < -.5
            tn[yy[ok], xx[ok]] = np.clip(val[ok], .2, 5.4)
    # the skirt it drags round its foot, and what flies with it
    for i, (rr, wd) in enumerate(((14, 8), (25, 7), (37, 5))):
        for th in np.linspace(0, 2 * np.pi, 320): 
            q = np.sin(3 * th - ph + i * 1.9)
            if q < -.45: continue
            for w in range(max(1, int(round(wd * min(1, (q + .5) * 1.1))))): 
                x, y = int(round(W / 2 + 2 + np.cos(th) * (rr + w * .8))), int(round(H - 20 + np.sin(th) * (rr + w * .8) * .36))
                if 0 <= x < W and 0 <= y < H and tn[y, x] < -.5: tn[y, x] = [4.9, 3.2, 2.2, 1.6, 2.4][min(w, 4)]
    m = tn > -.5; t = np.clip(np.round(tn), 0, 5).astype(int)
    for _ in range(2): p = np.pad(np.where(m, t, -1), 1, constant_values=-1); N = np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]]); lone = m & ((N == t).sum(0) == 0); t[lone] = np.maximum(np.median(N[:, lone], 0).astype(int), 0) if lone.any() else t[lone]; m &= ~((N < 0).sum(0) >= 3)
    for i in range(6): c.put(m & (t == i), SAND[i])
    for i, (h, r0, a0) in enumerate(((.9, 1.22, 0), (.7, 1.5, 2.2), (.55, 1.7, 4.0), (.35, 2.4, 1.0), (.2, 2.8, 5.2), (.8, 1.35, 3.4))):
        a = a0 - ph * 1 * 1 if 0 else a0 - ph; x, y = int(cxh(h) + np.cos(a) * rad(h) * r0), int(H - 22 - h * 84 + np.sin(a) * rad(h) * .34 * r0)
        if 1 <= x < W - 4 and 1 <= y < H - 4: c.box(x, y, x + 3, y + 3, '8c4c3c'); c.box(x, y, x + 2, y + 2, 'c88c64'); 
    return c.o
# ---- walls on the grid
WT = dict(line='48282a', gap='74483a', deep='8c5a3c', mid='aa7448', lit='c48c58', top='f4d498', top2='ecc482', tl='fcecc0', ts='cc9c64')
def wall(kind, seed=0, deep_=1):
    """Low walls: 24 dots wide a square, 14 of top and 20 of face. kind: run, end-left, end-right, down (runs up the screen), corner-left, corner-right, worn."""
    r = np.random.default_rng(seed + 40); W, H = 24, 34 if kind != 'down' else 24; c = C(W, H); w = WT
    def tops(x0, x1, y0, y1, cuts):
        c.box(x0, y0, x1, y1, w['top']); xs = [x0] + cuts + [x1]
        for a, b in zip(xs[:-1], xs[1:]):
            c.box(a, y0, b, y1, w['top'] if r.random() < .6 else w['top2']); c.box(a, y0, b, y0 + 1, w['tl']); c.box(a, y0, a + 1, y1 - 1, w['tl']); c.box(b - 1, y0, b, y1, w['ts'] if b != x1 or kind == 'end-right' else w['ts']); c.box(a, y1 - 1, b, y1, w['ts'])
            for _ in range(2): x, y = int(r.integers(a + 2, max(a + 3, b - 5))), int(r.integers(y0 + 2, y1 - 3)); c.box(x, y, x + int(r.integers(2, 5)), y + 1, w['ts'] if r.random() < .5 else w['tl'])
    def face(y0, y1):
        c.box(0, y0, W, y1, w['mid']); hh = 7; y = y0; j = 0
        while y < y1:
            e = min(y + hh, y1); off = [0, 12][(j + seed) % 2] if j else 0; js = sorted({(off + q) % 24 for q in (0, 13 + seed % 3)}); 
            xs = [0] + [q for q in js if 0 < q < 24] + [24]
            for a, b in zip(xs[:-1], xs[1:]):
                t = r.choice([w['mid'], w['mid'], w['deep'], 'b88050']); c.box(a, y, b, e, t); c.box(a, y, b, y + 1, w['lit'] if j else w['deep']); 
                if b < 24 or b in js or off == 0: c.box(b - 1, y, b, e, w['gap'])
                c.box(a, e - 1, b, e, w['gap']); x = int(r.integers(a + 1, max(a + 2, b - 5))); c.box(x, y + 3, x + 3, y + 4, w['lit'] if r.random() < .5 else w['deep'])
            y = e; j += 1
    if kind == 'down': tops(3, 21, 0, 12, []); tops(3, 21, 12, 24, []); c.box(2, 0, 3, 24, w['line']); c.box(21, 0, 22, 24, w['line']); return c.o
    tops(0, W, 0, 14, [int(11 + seed % 3)]); face(14, H); c.box(0, 0, W, 1, w['line']); c.box(0, H - 1, W, H, w['line'])
    if kind == 'end-left': c.box(0, 0, 1, H, w['line']); c.box(1, 14, 2, H - 1, w['lit'])
    if kind == 'end-right': c.box(W - 1, 0, W, H, w['line']); c.box(W - 3, 15, W - 1, H - 1, w['deep'])
    if kind.startswith('corner'): 
        c.box(3, 0, 21, 1, w['top']); c.box(3, 0, 4, 1, w['tl'])
        if kind == 'corner-left': c.box(0, 0, 1, H, w['line'])
        else: c.box(W - 1, 0, W, H, w['line']); c.box(W - 3, 15, W - 1, H - 1, w['deep'])
    if kind == 'worn':
        t = c.o[:14, :13].copy(); c.o[:9, :13] = 0; c.o[9:17, :13] = t[:8]; c.o[9:23, :13] = np.concatenate([t[:8], t[8:14]]); c.box(0, 9, 13, 10, w['line']); c.box(12, 0, 13, 14, w['line']); c.box(13, 1, 14, 13, w['tl'])
        for x0, x1, y0, y1 in ((0, 3, 9, 12), (9, 12, 9, 11)): c.o[y0:y1, x0:x1] = 0; c.box(x0, y1, x1, y1 + 1, w['line'])
    return c.o
# ---- small growth and small stones
def tuft(seed, w=30, h=22, tone=0):
    """Dry desert grass: blades from one foot, each with its own bend, the front ones lit."""
    r = np.random.default_rng(seed); c = C(w + 10, h + 8); cx, fy = c.w / 2, c.h - 3; n = int(w * .55); B = sorted([(r.random(), (i + .5) / n * 2 - 1) for i in range(n)]); K = [(('5c5028', '847434', 'a89440'), ('6c6030', 'b49c44', 'dcc460'), ('74682c', 'ccb450', 'f4e08c')), (('4c5830', '6c7c38', '8c9c48'), ('5c6830', '94a048', 'c0c464'), ('646c30', 'b0b450', 'e4dc84'))][tone]
    Y, X = np.mgrid[:c.h, :c.w]; c.put(((X - cx) / (w * .36)) ** 2 + ((Y - fy + .5) / 2.2) ** 2 <= 1, K[0][0])
    for j, (z, u) in enumerate(B):
        k = K[min(2, int(j / n * 3))]; l = h * (1 - .5 * abs(u) ** 1.5) * r.uniform(.6, 1.02); x0 = cx + u * w * .26; x1 = cx + u * w * .52 + r.uniform(-2, 2); p = [(x0 + (x1 - x0) * t ** 1.5, fy - l * t) for t in np.linspace(0, 1, 6)]; c.line([(x + 1, y) for x, y in p[:-1]], k[0]); c.line([(x - 1, y) for x, y in p[:3]], k[1]); c.line(p, k[1]); c.line(p[2:], k[2])
        if r.random() < .25: x, y = p[3]; c.line([(x, y), (x + np.sign(u + .01) * 3, y - 3)], k[2])
    return c.o
def heap(S, seed, n):
    """A few of the small stones lying together, back ones first."""
    r = np.random.default_rng(seed); c = C(60, 44); put = []
    for _ in range(300):
        if len(put) == n: break
        o = S[int(r.integers(len(S)))]; x, y = 30 + r.normal() * 11, 28 + r.normal() * 6
        if o.shape[0] > 20 and len(put): continue
        if all(abs(x - a) > (o.shape[1] + b[2].shape[1]) * .52 or abs(y - d) > 7 for b in put for a, d in [b[:2]]) and 0 <= x - o.shape[1] / 2 and x + o.shape[1] / 2 < 60 and y - o.shape[0] >= 0 and y < 43: put.append((x, y, o))
    for x, y, o in sorted(put, key=lambda t: t[1]): c.over(o, int(x - o.shape[1] / 2), int(y - o.shape[0]))
    return c.o
# ---- bones that stand out of the sand, set as bent tubes
def rib(pts, r0=4.6, r1=2.4, knob=True):
    """A rib: thick where it was joined, thin at its tip; lit along the upper side."""
    p = np.array(pts, float); t = np.linspace(0, 1, len(p)); tt = np.linspace(0, 1, 400); from scipy.interpolate import CubicSpline as CS; q = np.stack([CS(t, p[:, 0])(tt), CS(t, p[:, 1])(tt)], 1); q = q - q.min(0) + 8; W, H_ = (q.max(0) + 10).astype(int); c = C(W, H_); Y, X = np.mgrid[:H_, :W]
    d2 = (X[..., None] + .5 - q[:, 0]) ** 2 + (Y[..., None] + .5 - q[:, 1]) ** 2; i = d2.argmin(-1); d = np.sqrt(d2.min(-1)); rad = r0 + (r1 - r0) * tt ** .8; rad = rad + (1.5 * np.exp(-(tt / .05) ** 2) if knob else 0); m = d <= rad[i]
    off = ((X + .5 - q[i, 0]) * -.45 + (Y + .5 - q[i, 1]) * -.9) / rad[i]                                                                    # towards the light
    for a, col in ((-9, '8c6444'), (-.62, 'b88c64'), (-.28, 'dcb488'), (.12, 'f8dcac'), (.5, 'fff0cc')): c.put(m & (off > a), col)
    end = m & (tt[i] > .93); c.put(end & (off < .2), 'b88c64'); c.put(end & (off >= .2), 'dcb488'); c.edge('4a3028', '7c5c48'); return c.o
# ---- pots, barrels, chips
def jar(w, h, neck, bands, tone='clay', lid=None):
    """Turned on a wheel: a shape by its widths from the lip to the foot, bands of colour round it, light from the upper left."""
    T = dict(clay='4a2018 8c4428 b8643c dc9058 f8c890', brown='34201c 6c4028 946038 c08c50 e8c080', pale='4a3428 8c7050 bc9c70 dcc498 f8ecc8', teal='14343c 28646c 3c8c88 6cb8a4 b4e0c4', blue='1c2448 304c80 4474ac 78a8d0 c0dcec', cream='5c4434 a08468 ccb088 ecdcb0 fffae0', red='3c1418 7c2424 b03c30 dc6844 f8a470'); c = C(w + 4, h + 4); prof = np.interp(np.arange(h) / (h - 1.), np.linspace(0, 1, len(neck)), neck) * w / 2; cx = (w + 4) / 2
    for y in range(h):
        r = prof[y]; k = tone
        for (a, b, col) in bands:
            if a <= y / h < b: k = col
        t = T[k].split()
        for x in range(c.w):
            u = (x + .5 - cx) / max(r, .1)
            if abs(u) <= 1: yy = min(c.h - 1, 2 + y + int(round(1.6 * np.sqrt(1 - u * u)))) ; v = 3 if -.72 < u < -.18 else 4 if -.56 < u < -.36 and .2 < y / h < .6 else 2 if u < .35 else 1; v = 4 if -.55 < u < -.34 and y < h * .55 else v; c.box(x, yy, x + 1, yy + 1, t[v])
    m = c.o[..., 3] > 0; f = nd.binary_closing(m, np.ones((3, 1))) & ~m; ys, xs = np.where(f)
    for y, x in zip(ys, xs): c.o[y, x] = c.o[y - 1, x]
    c.edge('2c1818', '5c3428'); Y, X = np.mgrid[:c.h, :c.w]; r = prof[0]; ry = max(1.8, r * .3); c.o[:3] = 0; r += 1.6; e = ((X + .5 - cx) / r) ** 2 + ((Y + .5 - 3.4) / ry) ** 2; c.put(e <= 1.25, '2c1818'); c.put(e <= 1.0, T[tone].split()[3]); c.put(e <= .55, '34201c' if not lid else lid)
    if lid: 
        for dx, dy in ((-3, 0), (0, -1), (2, 1), (4, 0), (-1, 1)): c.put((X == int(cx + dx)) & (Y == 3 + dy) & (e <= .7), 'fff0c0')
    return c.o
def chip(seed, w, h):
    """A broken slab lying flat: its top lit, its near edge thick and dark."""
    r = np.random.default_rng(seed); n = int(r.integers(5, 7)); an = np.sort((np.arange(n) + r.uniform(-.3, .3, n)) / n * 2 * np.pi); P = [(w / 2 + 2 + np.cos(a) * w / 2 * r.uniform(.8, 1.05), h / 2 + 2 + np.sin(a) * h / 2 * r.uniform(.8, 1.05)) for a in an]; c = C(w + 6, h + 9)
    for d, col in ((3, '48282a'), (2, '8c5a3c'), (1, '8c5a3c')): c.put(c.poly([(x, y + d) for x, y in P]), col)
    top = c.poly(P); k = r.random() < .5; c.put(top, 'ecc482' if k else 'd49c70'); c.put(top & ~np.roll(top, 1, 0), 'fcecc0' if k else 'ecc090'); c.put(top & ~np.roll(top, 1, 1), 'fcecc0' if k else 'ecc090'); x, y = P[0]; c.line([(w / 2, h / 2), (w / 2 + 3, h / 2 + 2)], 'c48c58' if k else 'a86c4c'); c.edge('6c3c30', '9c6448'); return c.o
def trunk(o, m, lean=0):
    """Rings of old leaf stubs up a palm's trunk."""
    c = C(o.shape[1], o.shape[0]); c.o[:] = o; ys = np.where(m.any(1))[0]
    for y in ys:
        xs = np.where(m[y])[0]; a, b = xs.min(), xs.max(); g = (ys.max() - y); u = (np.arange(a, b + 1) - a) / max(1, b - a); arc = (g + np.round(2 * np.sin(np.pi * u))).astype(int) % 6
        for x, q, z in zip(range(a, b + 1), u, arc):
            shade = g > (ys.max() - ys.min()) * .72; col = '3c2420' if q < .06 or q > .94 else '4a2a22' if z == 0 else ('a87048' if q < .45 else '7c4c34') if z == 5 else ('84543c' if q < .55 else '5c3830'); col = {'a87048': '6c4430', '84543c': '4a2c24', '7c4c34': '4a2c24', '5c3830': '3c2420'}.get(col, col) if shade else col; c.o[y, x, :3] = rgb(col); c.o[y, x, 3] = 255
    y = ys.max(); xs = np.where(m[y])[0]; c.box(xs.min() , y, xs.max() + 1, y + 1, '3c2420'); return c.o
def agave(seed=1, w=22, h=16):
    r = np.random.default_rng(seed); c = C(w + 6, h + 6); cx, fy = c.w / 2, c.h - 3
    for u, l in sorted([(-.9, .55), (.9, .55), (-.6, .8), (.6, .8), (-.3, .95), (.3, .95), (0, 1.), (-.75, .35), (.75, .35), (-.35, .5), (.35, .5)], key=lambda t: -t[1]):
        x1, y1 = cx + u * w * .5, fy - l * h; c.put(c.poly([(cx + u * 4 - 2, fy), (cx + u * w * .3 - 1.5, fy - l * h * .5), (x1, y1), (cx + u * w * .3 + 1.5, fy - l * h * .45), (cx + u * 4 + 2, fy)]), '34582c'); c.line([(cx + u * 4, fy - 1), (x1, y1)], '7cac3c' if u <= .1 else '609034'); c.line([(x1, y1), (x1, y1 + 1)], 'dcd070')
    c.edge('26402a'); return c.o
def crate(w=15, d=8, h=15, brace=True):
    """A wooden box seen on its corner: two faces, a lid of planks, corner posts, a cross on each face."""
    c = C(w * 2 + 6, d * 2 + h + 6); x, y = w + 3, 2; top = [(x, y), (x + w, y + d), (x, y + 2 * d), (x - w, y + d)]; F = lambda u, v, side: (x - w + u * w, y + d + u * d + v * h) if side < 0 else (x + u * w, y + 2 * d - u * d + v * h)
    for side, (dk, md, lt) in ((-1, ('6c3420', '9c5430', 'c47840')), (1, ('4a2018', '743820', '96502c'))):
        c.put(c.poly([F(0, 0, side), F(1, 0, side), F(1, 1, side), F(0, 1, side)]), md)
        for v in ((.34, .67) if h > 10 else (.5,)): c.line([F(0, v, side), F(1, v, side)], dk)
        if brace: c.line([F(.1, .92, side), F(.9, .1, side)], '3c1c18', 4); c.line([F(.1, .9, side), F(.9, .1, side)], lt, 2)
        for v in (0.02, .98): c.line([F(0, v, side), F(1, v, side)], lt if v < .5 else dk, 2)
        for u in (.04, .96): c.line([F(u, 0, side), F(u, 1, side)], lt, 2)
    c.put(c.poly(top), 'd08c50')
    for k in (.33, .66): c.line([(x - w * (1 - k) , y + d + d * k - 0), (x + w * k, y + d * k)], '84482c')
    for k in (.36, .69, .05): c.line([(x - w * (1 - k) + 1, y + d + d * k), (x + w * k, y + d * k + 1)], 'ecb070')
    c.line([top[3], top[2], top[1]], 'f0bc80'); c.line([(x, y + 2 * d), (x, y + 2 * d + h)], '3c1c18'); c.edge('2c1414', '5c2c20'); return c.o
