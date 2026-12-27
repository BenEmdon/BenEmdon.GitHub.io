"""The giant halves of the biggest attacks (big/ in n-bosses), each drawn in the hand and the inks of whoever it belongs to:
   claw (the Landlord's, in plates, with an arm that goes on for ever), root (the Tangle's own briars), hill (the Pond Man from below),
   sword (the Captain's), wave (three bands and a lip of foam). python3 giants.py look | write"""
import sys, os, json, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, scipy.ndimage as nd
from PIL import Image, ImageDraw
from lift import OUT, hexc, show
BAY = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16 - .5
INK = '17131c'
CRAB = ('3c141c', '64202a', '8e2f32', 'b44a40', 'cf7460', 'd4a24c'); BRIAR = ('17131c', '18261f', '263d2c', '3a5a38', '567a48', '7c9c5c'); FROG = ('18261f', '263d2c', '3a5a38', '567a48', '7c9c5c'); BELLY = ('263d2c', '3a5a38', '567a48', '7c9c5c', 'a4ba7a', 'ccd4a0')
STEEL = ('35323f', '656674', '84868f', 'a5a6a6', 'cad6dc', 'f6ecd0'); GOLD = ('452b22', '8a5424', 'a67a50', 'd4a24c', 'e8c878'); GRIP = ('2b1a18', '452b22', '63402c', '8a5424'); SEA = ('18203c', '26345c', '3a5282', '587aa8', '86a6c8', 'b8cfde')

def smooth(pts, closed=False, n=16):
    p = [np.array(q, float) for q in pts]; p = [p[-1]] + p + [p[0], p[1]] if closed else [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(p[-2])
    return np.array(out)
def poly(H, W, pts, curve=True):
    q = smooth(pts, True) if curve else np.array(pts, float); i = Image.new('1', (W, H)); ImageDraw.Draw(i).polygon([tuple(v) for v in q], fill=1); return np.array(i)
def oval(H, W, cx, cy, rx, ry, a=0):
    Y, X = np.mgrid[:H, :W]; X, Y = X - cx, Y - cy; c, s = np.cos(a), np.sin(a); return ((X * c + Y * s) / rx) ** 2 + ((Y * c - X * s) / ry) ** 2 <= 1
def clumps(H, W, seed, k, ky=None):
    n = nd.gaussian_filter(np.random.default_rng(seed).random((H, W)), (ky or k, k), mode='wrap'); n = (n - n.mean()) / n.std(); return n
def light(m, r, up=(-.55, -.62)):
    """How lit a rounded thing is, 0 to 1: r is how far in from the edge it goes on rounding."""
    P = 4; d = nd.distance_transform_edt(np.pad(m, P))[P:-P, P:-P]; t = np.clip(d / r, 0, 1); h = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)) * r; h = nd.gaussian_filter(h, max(1, r * .12)); gy, gx = np.gradient(h); z = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); return np.clip(-(up[0] * gx + up[1] * gy) * z + z * .56, -.4, 1.2)
def lay(o, m, v, inks, dith=.35, line=INK, tidy=True, only=None):
    """v in steps, a check one step wide at most between two of them, little clumps never single dots, and a dark line round."""
    if only is not None: m = m & only
    if not m.any(): return m
    H, W = m.shape; n = len(inks); B = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]; q = np.clip(v, 0, .999) * n
    if tidy: flat = np.floor(q); s = nd.median_filter(flat, 3); near = np.abs(q - np.round(q)) < dith * .5; i = np.where(near & (dith > 0), np.floor(q + B * dith), s)
    else: i = np.floor(q + B * dith)
    i = np.clip(i, 0, n - 1).astype(int); o[m] = np.array([hexc(c) for c in inks], np.uint8)[i[m]]
    if line: o[m & ~nd.binary_erosion(m, border_value=1)] = hexc(line)
    return m
def strokes(o, m, pts, inks_from, to, w=2):
    pass
def tube(H, W, pts, ws):
    """A line with thickness: mask, how far across (-1 to 1) and how far along (dots)."""
    c = smooth(pts, n=int(max(14, max(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])) * 1.1))); r = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(ws)), ws); g = np.gradient(c, axis=0); g /= np.maximum(np.hypot(g[:, 0], g[:, 1]), 1e-6)[:, None]; along = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    m = np.zeros((H, W), bool); u = np.zeros((H, W)); s = np.zeros((H, W)); best = np.full((H, W), 9.)
    for (x, y), k, (gx, gy), a in zip(c, r, g, along):
        x0, x1, y0, y1 = int(max(0, x - k - 1)), int(min(W, x + k + 2)), int(max(0, y - k - 1)), int(min(H, y + k + 2))
        if x0 >= x1 or y0 >= y1: continue
        Y, X = np.mgrid[y0:y1, x0:x1]; d = np.hypot(X - x, Y - y) / max(k, .6); w = d < np.minimum(1, best[y0:y1, x0:x1]); best[y0:y1, x0:x1][w] = d[w]; m[y0:y1, x0:x1][w] = True; u[y0:y1, x0:x1][w] = (((X - x) * .72 + (Y - y) * .55) / max(k, .6))[w]; s[y0:y1, x0:x1][w] = a
    return m, u, s

# ---- the Landlord's claw. Frame 0 open, 1 shut, 2 one length of the arm (120 dots) to go on top as often as it takes.
def claw():
    W, H = 300, 392; out = []; PER = 120
    def shell(o, m, r, seed, base=0., rough=.10, hot=None):
        v = light(m, r) + clumps(H, W, seed, 3.2, 2.2) * rough * .55 + clumps(H, W, seed + 9, 8, 6) * rough * .7 + base; lay(o, m, v * .82 + .06, CRAB[1:5], .3)
        y = m & (nd.distance_transform_edt(m) > 5) & (v > 1.02) & (clumps(H, W, seed + 4, 3, 2) > .1); y = nd.binary_opening(y, np.ones((2, 3))); o[y] = hexc(CRAB[5])
        d = m & (v < .12); o[d & nd.binary_erosion(m)] = hexc(CRAB[0])
    def arm(o, y0, n):
        for i in range(n): # plates like tiles, the lower ones over the upper
            y = y0 + i * 40; w = 46 + (3 if i % 3 == 1 else 0); m = poly(H, W, [(150 - w, y + 4), (150 - w * .5, y - 2), (150 + w * .5, y - 2), (150 + w, y + 4), (150 + w - 3, y + 34), (150 + w * .45, y + 45), (150 - w * .45, y + 45), (150 - w + 3, y + 34)]); shell(o, m, 24, 5 + i % 3, -.02)
            for j, x in enumerate((-30, -8, 16)): # a few bumps where the plate folds
                k = oval(H, W, 150 + x + (i % 3) * 4, y + 34, 5, 3.6); lay(o, k, light(k, 5) + .2, CRAB[2:6], 0)
    for f in (0, 1):
        o = np.zeros((H, W, 4), np.uint8); g = 0 if f == 0 else 1
        arm(o, -32, 3)
        # the thumb behind
        a = [(176, 128), (222, 134), (258, 172), (272, 226), (262, 284), (232, 340), (206, 372), (204, 330), (206, 292), (196, 244), (176, 208)] if not g else [(176, 128), (222, 134), (254, 172), (262, 226), (244, 284), (204, 344), (160, 386), (164, 340), (178, 300), (178, 250), (168, 208)]
        m = poly(H, W, a); shell(o, m, 34, 21, -.16)
        # the big half: a palm that swells and a beak that hooks in
        b = [(118, 100), (176, 98), (208, 134), (210, 186), (184, 218), (152, 228), (134, 252), (126, 296), (122, 336), (110, 378), (78, 350), (44, 300), (22, 238), (24, 178), (54, 126)] if not g else [(118, 100), (176, 98), (210, 134), (214, 190), (192, 226), (166, 248), (152, 280), (150, 330), (158, 388), (110, 364), (62, 314), (30, 244), (28, 178), (56, 126)]
        m = poly(H, W, b); shell(o, m, 46, 31, .02, .13)
        # a seam where the palm is made of two plates
        s, _, _ = tube(H, W, [(58, 150), (96, 178), (140, 180), (196, 150)], (1.2, 1.6, 1.6, 1.)); o[s & nd.binary_erosion(m, iterations=3)] = hexc(CRAB[1]); s2 = np.roll(s, 2, 0) & ~s & nd.binary_erosion(m, iterations=3); o[s2] = hexc(CRAB[4])
        # teeth along both edges
        T = [(150, 232, 7), (134, 254, 8), (127, 276, 8), (124, 298, 7), (121, 320, 6), (117, 341, 5)] if not g else [(168, 250, 6), (155, 270, 7), (151, 292, 7), (150, 314, 6), (152, 336, 6)]
        U = [(190, 236, 6), (199, 258, 7), (205, 280, 7), (205, 302, 6), (205, 324, 5)] if not g else [(180, 262, 5), (180, 284, 6), (175, 306, 6), (168, 328, 5)]
        for q, side in ((T, 1), (U, -1)):
            for x, y, r in q: k = poly(H, W, [(x - side * 5, y - r), (x + side * r * .9, y + 1), (x - side * 5, y + r)], False); lay(o, k, light(k, 6) + .1, ('8f7a5e', 'd3bd94', 'f6ecd0'), 0)
        # knobs on the back of it
        for x, y, r in ((44, 168, 6), (38, 200, 7), (42, 234, 6), (56, 268, 5), (84, 128, 6), (120, 120, 5)): k = oval(H, W, x, y, r, r * .8); lay(o, k, light(k, r) + .25, CRAB[2:6], 0, CRAB[1])
        # the cuff, over the top of it
        m = poly(H, W, [(92, 84), (150, 76), (208, 84), (212, 104), (190, 122), (150, 128), (110, 122), (88, 104)]); shell(o, m, 22, 41, .04)
        out.append(o)
    o = np.zeros((H, W, 4), np.uint8); arm(o, -32 - PER, 7); o[PER + 8:] = 0; keep = o.copy(); o = np.zeros_like(keep); o[H - PER - 8:] = keep[:PER + 8]; out.append(o)
    return out, 150, 392, dict(per=PER)

# ---- the Tangle's briars: thin, dark, curling over at the top, thorns down both sides, two or three wound together, earth thrown up at the foot.
def briar(o, pts, ws, seed, inks=BRIAR, thorns=True, dim=0):
    H, W = o.shape[:2]; m, u, s = tube(H, W, pts, ws); v = .30 - u * .36 + np.sin(s / 6 + u * 2.6 + seed) * .09 + clumps(H, W, seed, 2.6, 2) * .07 - dim
    if thorns:
        c = smooth(pts, n=24); g = np.gradient(c, axis=0); r = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(ws)), ws); L = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; at, side = 14 + seed % 7, 1
        while at < L[-1] - 6:
            i = int(np.searchsorted(L, at)); t = g[i] / max(1e-6, np.hypot(*g[i])); n = np.array([-t[1], t[0]]) * side; p = c[i] + n * r[i] * .8; z = 5 + r[i] * .7; k = poly(H, W, [p - t * 2.6, p + n * z + t * 3, p + t * 2.8], False); lay(o, k, np.where(np.indices((H, W))[1] < p[0], .9, .55) - dim, (inks[1], inks[2], inks[4], inks[5]), 0); at += 17 + (seed * 7 + i) % 9; side = -side
    lay(o, m, v, inks[:6] if len(inks) == 6 else inks, .22); return m
def root():
    W, H = 200, 470; out = []
    for f in range(4):
        o = np.zeros((H, W, 4), np.uint8); r = np.random.default_rng(40 + f); F = -1 if f % 2 else 1; X = lambda x: 100 + (x - 100) * F
        def curl(x, y, R, turn, a0): # the end winds up on itself
            return [(x + np.cos(a0 + turn * q * 5.4) * R * (1 - q * .72), y + np.sin(a0 + turn * q * 5.4) * R * (1 - q * .72)) for q in np.linspace(0, 1, 8)]
        top = 60 + f * 14; sway = (18, -22, 26, -14)[f]
        back = [(X(128), 470), (X(140), 390), (X(104), 310), (X(134), 236), (X(118), 170 + f * 8)] + [(X(p), q) for p, q in curl(140, 150 + f * 8, 22, 1, np.pi)]
        briar(o, back, (8, 7.5, 7, 6, 5, 4, 3, 2.2, 1.6), 3 + f, dim=.14)
        main = [(X(84), 470), (X(74), 400), (X(100), 318), (X(72 + sway * .4), 232), (X(98 + sway * .3), 150), (X(84), top + 44)] + [(X(p), q) for p, q in curl(56, top + 30, 28, -1, 0)]
        briar(o, main, (13, 12, 11, 9.5, 8, 6.5, 5, 4, 3, 2.2, 1.5), 11 + f)
        third = [(X(112), 470), (X(108), 430), (X(70), 372), (X(98), 296), (X(126), 262)] + [(X(p), q) for p, q in curl(142, 246, 17, -1, np.pi * .8)]
        briar(o, third, (8, 8, 7, 5.5, 4, 3, 2.2, 1.6), 23 + f, dim=-.02)
        c = smooth(main, n=20)
        for at, a, z in ((.24, 1, 1.), (.40, -1, .8), (.55, 1, .9)): # small ones off the side
            x, y = c[int(len(c) * at)]; a *= F; e = [(x, y), (x + a * 16 * z, y - 12 * z), (x + a * 32 * z, y - 34 * z), (x + a * 30 * z, y - 56 * z)] + [(x + a * (30 - 10 + np.cos(q) * 10) * z, y - (60 + np.sin(q) * 10) * z) for q in np.linspace(.6, 4.4, 5)]
            briar(o, e, (4.4, 3.8, 3.2, 2.6, 2.2, 1.8, 1.5, 1.2), 31 + f + int(at * 90), dim=-.04)
        briar(o, main, (13, 12, 11, 9.5, 8, 6.5, 5, 4, 3, 2.2, 1.5), 11 + f)
        briar(o, third, (8, 8, 7, 5.5, 4, 3, 2.2, 1.6), 23 + f, dim=-.02)
        out.append(o)
    # the earth it comes up through: a heap either side of where it stands, two of them
    return out, 100, 470, {}
def earth():
    out = []; W, H = 116, 46
    for f in range(2):
        o = np.zeros((H, W, 4), np.uint8); n = clumps(H, W, 60 + f, 3, 2); r = np.random.default_rng(f + 3)
        for i, (x, y, rx, ry) in enumerate(((58, 45, 50, 14), (34, 46, 24, 17 + f * 3), (80 - f * 6, 46, 26, 20 - f * 4), (56, 47, 26, 15))): m = oval(H, W, x, y, rx, ry); m |= oval(H, W, x, y, rx + 3, ry + 2) & (n > .4); lay(o, m, light(m, 12) * .8 + n * .08, ('2b1a18', '452b22', '63402c', '855a3a'), .25)
        for i in range(7): x, y, z = r.integers(14, 102), r.integers(32, 44), r.uniform(3, 6); m = poly(H, W, [(x - z, y + z * .5), (x - z * .5, y - z * .6), (x + z * .6, y - z * .5), (x + z, y + z * .4)], False); lay(o, m, light(m, z) * .9 + .05, ('2b1a18', '63402c', '855a3a', 'a67a50'), 0)
        out.append(o)
    return out, 58, 44, {}

# ---- the Pond Man from underneath, coming down feet first: pale folded belly, warts up the sides, two webbed feet with the toes spread.
def frog():
    K = .74; W, H = int(368 * K), int(402 * K); o = np.zeros((H, W, 4), np.uint8); cx = 184; Y, X = np.mgrid[:H, :W] / K
    P_, O_, T_, L_ = globals()['poly'], globals()['oval'], globals()['tube'], globals()['light']
    poly = lambda H, W, p, c=True: P_(H, W, [(x * K, y * K) for x, y in p], c); oval = lambda H, W, x, y, a, b: O_(H, W, x * K, y * K, a * K, b * K); tube = lambda H, W, p, w: T_(H, W, [(x * K, y * K) for x, y in p], [max(.6, z * K) for z in w]); light = lambda m, r: L_(m, r * K)
    body = poly(H, W, [(cx, 6), (cx + 78, 14), (cx + 132, 62), (cx + 152, 140), (cx + 150, 214), (cx + 118, 276), (cx + 56, 306), (cx, 312), (cx - 56, 306), (cx - 118, 276), (cx - 150, 214), (cx - 152, 140), (cx - 132, 62), (cx - 78, 14)])
    v = light(body, 74) + clumps(H, W, 3, 5, 3) * .05 + clumps(H, W, 5, 2, 1.6) * .035; lay(o, body, v * .74 + .02, FROG, .3)
    for a in (-1, 1): # eyes on top, half shut, looking down at who's under him
        x = cx + a * 74; k = oval(H, W, x, 26, 36, 32); lay(o, k, light(k, 30) * .8 + clumps(H, W, 9, 3, 2) * .05, FROG, .25); e = oval(H, W, x, 32, 23, 17); lay(o, e, .55 + .3 * (X - x < -4) - .2 * (X - x > 12), ('8a5424', 'd4a24c', 'e8c878'), 0); lay(o, oval(H, W, x - a * 2, 39, 11, 9) & e, 0, (INK, INK), 0, None); o[oval(H, W, x - 6, 35, 3, 3)] = hexc('f6ecd0')
        lid = e & (Y < 27); lay(o, lid, light(k, 30) * .8, FROG[1:], 0, None); o[e & (np.abs(Y - 27.5) < .9)] = hexc(INK)
    row = 74 + 16 * ((X - cx) / 116.) ** 2 + 3 * np.sin(X / 17.); mo = np.abs(X - cx) < 122; o[body & mo & (np.abs(Y - row) < 1.6)] = hexc(INK); o[body & mo & (Y - row > 1.6) & (Y - row < 5)] = hexc(FROG[3]); o[body & mo & (row - Y > 1.6) & (row - Y < 4)] = hexc(FROG[1])
    for a in (-1, 1): o[oval(H, W, cx + a * 11, 58, 3.4, 2.4)] = hexc(INK)
    # the belly: lighter, in soft folds that sag
    bel = poly(H, W, [(cx, 92), (cx + 66, 98), (cx + 104, 132), (cx + 112, 190), (cx + 84, 256), (cx + 40, 288), (cx, 294), (cx - 40, 288), (cx - 84, 256), (cx - 112, 190), (cx - 104, 132), (cx - 66, 98)]); w = light(bel, 60) * .72 + .08 + clumps(H, W, 8, 6, 2.5) * .045
    for y0, dy, a in ((134, 30, .13), (182, 38, .16), (230, 38, .16), (268, 24, .12)):
        row = y0 + dy * (1 - ((X - cx) / 118.) ** 2) * .9 - dy * .4; d = Y - row; w = w - a * np.exp(-np.maximum(d, 0) / 6.) * (d >= 0) * 1.3 + a * .5 * np.exp(-np.maximum(-d, 0) / 5.) * (d < 0)
    lay(o, bel, w, BELLY, .3, '263d2c')
    for y0, dy in ((134, 30), (182, 38), (230, 38), (268, 24)): # and the crease itself, thin, broken near the ends
        row = np.round(y0 + dy * (1 - ((X - cx) / 118.) ** 2) * .9 - dy * .4); k = (np.abs(Y - row) < .68) & nd.binary_erosion(bel, iterations=9) & (np.abs(X - cx + 6 * np.sin(y0)) < 92); o[k] = hexc('3a5a38')
    r = np.random.default_rng(5)
    for i in range(46): # warts where he's green
        a = r.uniform(0, 6.3); q = r.uniform(.8, .97); x, y, z = cx + np.cos(a) * 150 * q, 160 + np.sin(a) * 146 * q, r.uniform(3, 6.5); k = oval(H, W, x, y, z, z * .8)
        if (k & ~nd.binary_erosion(body, iterations=5)).any() or (k & bel).any(): continue
        lay(o, k, light(k, z) + .2, FROG[2:], 0, FROG[0])
    def leg(s): # thigh out, shin in, foot flat to us
        P = lambda x: cx + s * x; th = poly(H, W, [(P(58), 214), (P(112), 184), (P(160), 214), (P(166), 262), (P(138), 306), (P(92), 316), (P(60), 288)]); lay(o, th, light(th, 40) * .8 + clumps(H, W, 11 + s, 4, 3) * .05, FROG, .3)
        for i in range(7): x, y, z = P(84 + (i * 37) % 66), 206 + (i * 53) % 84, 3 + i % 3; k = oval(H, W, x, y, z, z * .8); (k & ~nd.binary_erosion(th, iterations=3)).any() or lay(o, k, light(k, z) + .2, FROG[2:], 0, FROG[0])
        web = poly(H, W, [(P(66), 296), (P(118), 292), (P(150), 330), (P(164), 366), (P(136), 358), (P(116), 384), (P(96), 364), (P(66), 386), (P(56), 360), (P(20), 366), (P(40), 328)]); lay(o, web, light(web, 26) * .62 + .16 + clumps(H, W, 14, 3, 3) * .04, BELLY[1:5], .25)
        for tx, ty in ((166, 368), (118, 388), (66, 390), (16, 368)):
            m, u, _ = tube(H, W, [(P(92), 304), (P(92 + (tx - 92) * .5), 304 + (ty - 304) * .52), (P(tx), ty)], (13, 8.5, 6)); lay(o, m, .55 - u * .3 * 1 + clumps(H, W, 17, 2.5, 2.5) * .05, FROG[1:], .25); k = oval(H, W, P(tx), ty - 1, 9, 8); lay(o, k, light(k, 9) * .8 + .22, BELLY[1:6], 0)
            for q in (.45, .72): k, _, _ = tube(H, W, [(P(92 + (tx - 92) * q) - 4, 304 + (ty - 304) * q + 1), (P(92 + (tx - 92) * q) + 4, 304 + (ty - 304) * q + 1)], (.7, .7)); o[k & m] = hexc(FROG[1])
        sole = oval(H, W, P(92), 306, 28, 18); lay(o, sole, light(sole, 16) * .75 + .1, BELLY[1:5], .25)
    leg(-1); leg(1); return [o], int(cx * K), int(392 * K), {}

# ---- the Captain's own sword, sixty times too big: hard bands of metal, one edge that catches everything.
def sword():
    W, H = 190, 500; o = np.zeros((H, W, 4), np.uint8); Y, X = np.mgrid[:H, :W]; cx = 95
    w = np.where(Y < 420, 34 - (Y - 130) * .012, np.maximum(0, 34 - 3.5 - (Y - 420) * .39)); blade = (np.abs(X - cx + .5) <= w) & (Y >= 120) & (Y < 498); u = (X - cx) / np.maximum(w, 1)
    b = np.full((H, W), 2); b[u < -.16] = 4; b[(u >= -.16) & (u < .16)] = 1; b[u >= .16] = 2; b[u >= .62] = 3; b[u < -.78] = 5; b[(u >= .10) & (u < .16)] = 4
    g = clumps(H, W, 4, 1.2, 26); sl = (Y * .5 + X) % 118; b[(u < -.2) & (u > -.74) & (sl > 60) & (sl < 84) & (g > -.6)] = 5; b[(u > .2) & (u < .58) & (sl > 20) & (sl < 52) & (g > -.4)] = 1; b[(u < -.2) & (u > -.74) & (sl > 104) & (g > -.2)] = 3
    b[(Y > 398) & (u < 0) & (u > -.7) & (b == 4) & (Y % 2 == 0) & False] = 3
    o[blade] = np.array([hexc(c) for c in STEEL], np.uint8)[b[blade]]; full = blade & (np.abs(u) < .16) & (Y > 372); o[full] = hexc(STEEL[2]); o[blade & (np.abs(X - cx) < 1) & (Y > 372)] = hexc(STEEL[4])
    for x, y, d in ((62, 236, 1), (126, 312, -1), (67, 360, 1)): k = poly(H, W, [(x - 6 * d, y - 5), (x + 7 * d, y), (x - 6 * d, y + 4)], False); o[k & blade] = 0 # it's been used
    on = o[..., 3] > 0; o[on & ~nd.binary_erosion(on)] = hexc(INK)
    grip = poly(H, W, [(84, 26), (106, 26), (108, 100), (82, 100)], False); band = ((Y + (X - cx) * .5) // 9 % 2 == 0); lay(o, grip, light(grip, 12) * .8 + np.where(band, .12, -.14), GRIP, 0)
    m = poly(H, W, [(12, 88), (30, 96), (62, 98), (95, 92), (128, 98), (160, 96), (178, 88), (184, 104), (166, 116), (124, 122), (95, 132), (66, 122), (24, 116), (6, 104)]); lay(o, m, light(m, 14) * .92 + clumps(H, W, 7, 3, 2) * .05, GOLD, .2)
    for x in (14, 176): k = oval(H, W, x, 101, 13, 13); lay(o, k, light(k, 13) + .04, GOLD, 0)
    k = oval(H, W, cx, 16, 17, 15); lay(o, k, light(k, 15) + .04, GOLD, 0); k = poly(H, W, [(95, 96), (108, 110), (95, 126), (82, 110)], False); v = np.where(X + Y < 200, .9, .4) - np.where(X > 95, .25, 0); lay(o, k, v, ('3c141c', '8e2f32', 'b44a40', 'cf7460'), 0)
    return [o], cx, 498, {}

# ---- the tide: a wall of water leaning left. Three clear bands, lines of light that follow the curl, foam at the lip and nowhere else.
def wave():
    W, H = 460, 520; out = []; Y, X = np.mgrid[:H, :W]; B = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]
    for f in range(6):
        body = f >= 3; k = f % 3; o = np.zeros((H, W, 4), np.uint8); ph = k * 2 * np.pi / 3
        top = 112 + 9 * np.sin(X / 460. * 2 * np.pi * 2 + ph) + 5 * np.sin(X / 460. * 2 * np.pi * 5 - ph)
        if body: m = Y > top
        else:
            m = poly(H, W, [(70, 640), (84, 470), (120, 350), (150, 262), (156, 200), (134, 160), (98, 146), (60, 158), (34, 188), (24, 214), (12, 200), (14, 160), (36, 116), (74, 82), (130, 62), (200, 64), (270, 84), (340, 100), (400, 108), (470, 112), (560, 118), (560, 640)]); e_ = np.clip((X - 270) / 130., 0, 1); m = np.where(X > 270, Y > (84 + (X - 270) * .2) * (1 - e_) + top * e_, m)
        ins = nd.distance_transform_edt(m)
        # how high up the water you are: bands follow the swell, and the hollow side of the curl is in its own shade
        q = 1 - (Y - 70) / 450. + .03 * np.sin(X / 460. * 2 * np.pi * 2 + ph) + .014 * np.sin(X / 460. * 2 * np.pi * 5 + ph)
        if not body: hol = poly(H, W, [(70, 640), (84, 470), (120, 350), (150, 262), (156, 200), (134, 160), (150, 128), (190, 150), (214, 220), (206, 300), (176, 390), (150, 480), (140, 640)]); q = q - .34 * nd.gaussian_filter(hol.astype(float), 13) - .10 * np.clip((180 - X) / 180., 0, 1) * (Y < 230)
        cuts = (.80, .52, .24); lv = [4, 3, 2, 1]; i = np.full((H, W), 1); 
        for c, u in zip(cuts[::-1], (2, 3, 4)): i[q + B * .06 > c] = u
        o[m] = np.array([hexc(c) for c in SEA], np.uint8)[i[m]]
        r = np.random.default_rng(12) # long lines that lean with it, light in the light bands and dark in the dark
        for n in range(26):
            y0 = 150 + n * 14 + r.integers(-5, 6); x0 = r.integers(0, 460) - k * 153 // 9; L = r.integers(36, 110); t = np.zeros((H, W), bool)
            for w in (0, 460, -460): t |= tube(H, W, [(x0 + w, y0), (x0 + w + L * .5, y0 - 5), (x0 + w + L, y0 - 2)], (.6, 1.7, .6))[0] if -L < x0 + w < W else False
            t &= ins > 9; o[t] = np.array([hexc(c) for c in (SEA[1], SEA[2], SEA[3], SEA[4], SEA[5], SEA[5])], np.uint8)[i[t]]
        if not body: # the lines of it being pulled up into the curl
            c = smooth([(84, 470), (120, 350), (150, 262), (156, 200), (134, 160), (98, 146), (60, 158), (34, 188)]); g = np.gradient(c, axis=0); g /= np.hypot(g[:, 0], g[:, 1])[:, None]
            for a, (off, a0, a1) in enumerate(((15, .22, .86), (29, .10, .72), (44, .30, .80), (60, .16, .62))):
                p = [tuple(c[int(z * (len(c) - 1))] + np.array([-g[int(z * (len(c) - 1))][1], g[int(z * (len(c) - 1))][0]]) * off) for z in np.linspace(a0, a1, 9)]; t = tube(H, W, p, (.6, 1.4, 2., 1.6, .6))[0] & (ins > 7); o[t] = np.array([hexc(z) for z in (SEA[1], SEA[2], SEA[3], SEA[4], SEA[5], SEA[5])], np.uint8)[i[t]]
        # foam: one ragged band along the lip, heavier where it breaks, bitten into from below
        n = nd.gaussian_filter1d(np.random.default_rng(70 + k).random((H, W)), 1) * 0 + clumps(H, W, 70 + k, 5, 4); up = ~m & (np.roll(m, -1, 0)); edge = m & (nd.distance_transform_edt(~up & ~(~m & (X < 160) & (Y < 215) & (Y < 1e9) & nd.binary_dilation(m, iterations=1) & ((X < 60) | (Y < 120)))) < 60)
        lipd = nd.distance_transform_edt(~up) if body else nd.distance_transform_edt(~(up & ((X < 60) | (Y < 135)) & (Y < 215)))
        big = 7 if body else np.clip(np.where(X < 200, 20, 20 - (X - 200) * .058), 6, 20); foam = m & (lipd < big * (.72 + n * .34)) & (Y < 240)
        spray = np.zeros((H, W), bool)
        if not body:
            for x, y, L in ((16, 196, 24 + k * 3), (27, 186, 12), (41, 172, 20 - k * 3), (62, 160, 9), (9 - k, 232 + k * 5, 3)): spray |= tube(H, W, [(x, y - 14), (x - 3, y), (x - 4, y + L)], (7, 5.5, 2.2))[0] if L > 4 else oval(H, W, x, y, 4, 5)
            foam |= spray
        out_ = foam | nd.binary_dilation(foam, iterations=2) & ~m & (n > -.3); foam = nd.binary_opening(out_, iterations=1)
        d = nd.distance_transform_edt(foam); low = foam & ~np.roll(foam, -4, 0); mid = foam & ~np.roll(foam, -8, 0) & ~low; o[foam] = hexc('f6ecd0'); o[foam & (n > .9) & (d > 4)] = hexc('cad6dc'); o[mid] = hexc('cad6dc'); o[low] = hexc('a0b0c0')
        e = m & ~foam & ~nd.binary_erosion(m, border_value=1); o[e] = hexc(SEA[1]); out.append(o)
    return out, 40, 512, {}
# ---- Becalyn's own eye, growing where it is: the flat bands and the split red of the one in her face, eight sizes, in the dark skin it sits in.
def stare():
    W, H = 220, 150; out = []; Y, X = np.mgrid[:H, :W]; X, Y = X - 110 + .5, Y - 75 + .5
    for f in range(8):
        R = 16 + f * 7.; h = R * (.60 + .02 * f); o = np.zeros((H, W, 4), np.uint8); n = clumps(H, W, 5, 3, 2)
        lens = lambda a, b, dy=0: np.abs(Y - dy) < b * np.clip(1 - np.abs(X / a) ** 2.1, 0, 1)
        k = 2.5 + f * 1.3; skin = lens(R + k * 3.2, h + k * 2.4); o[skin & (n * .8 + (np.hypot(X, Y * 1.6) / (R + k * 3) < 1) * 1.2 > .1)] = hexc('17131c'); fold = skin & lens(R + k * 2.6, h + k * 1.7, -k * .3) & ~lens(R + k * 2.2, h + k * 1.1, -k * .1) & (Y < 0) & (np.abs(X) < R * .8); o[fold] = hexc('35323f')
        if f > 2: f2 = lens(R + k * 2.4, h + k * 1.5, k * .2) & ~lens(R + k * 2.1, h + k * .95, k * .2) & (Y > 0) & (np.abs(X) < R * .55); o[f2 & skin] = hexc('241f2b')
        e = lens(R, h); shade = np.array([hexc(c) for c in ('a67a50', 'cf7460', 'dc9a74', 'ead9b4')], np.uint8); q = 2.95 - np.maximum(0, (X / R) * 1.5 + .1) * 1.4 - np.maximum(0, -Y / h) * 1.5 - np.maximum(0, -X / R - .5) * 2; q -= (Y < -h * .46 + np.abs(X) * .1) * .6; o[e] = shade[np.clip(q, 0, 3).astype(int)][e]
        ix = -R * .16; ir = ((X - ix) / (R * .40)) ** 2 + (Y / (h * 1.02)) ** 2; rim = max(1.4, R * .045); I = e & (ir < 1); o[I] = hexc('3c141c'); inn = e & (((X - ix) / (R * .40 - rim)) ** 2 + (Y / (h * 1.02 - rim)) ** 2 < 1); o[inn] = hexc('8e2f32')
        spoke = np.sin(np.arctan2(Y, X - ix) * 11 + np.sin(np.hypot(X - ix, Y) * .3)) * .16; o[inn & (Y / h + spoke * (R > 24) > -.22)] = hexc('b44a40'); o[inn & (Y / h + spoke * (R > 24) + .1 * np.abs(X - ix) / (R * .4) > .06)] = hexc('ff4a38')
        o[inn & (np.abs(X - ix) < R * .085 * np.clip(1.25 - np.abs(Y / h), 0, 1) + .6)] = hexc('17131c')
        lo = lens(R, h, 0) & ~lens(R, h, max(1.2, R * .05)) & e; o[lo] = hexc('3c141c')
        if R > 20: g = e & (((X - ix + R * .22) / (R * .07)) ** 2 + ((Y + h * .5) / (R * .06)) ** 2 < 1); o[g] = hexc('f6ecd0')
        out.append(o)
    return out, 110, 75, {}
# ---- Lord Umber's fire: tongues of it, each one a leaf of flame like the one he carries. 0 to 5 tall, 6 to 11 half as big.
def blaze():
    W, H = 72, 124; out = []; Y, X = np.mgrid[:H, :W]
    for f in range(12):
        z = 1 if f < 6 else .58; p = f % 6 * 2 * np.pi / 6; v = (H - 1 - Y) / (116 * z); o = np.zeros((H, W, 4), np.uint8); mid = 36 + (np.sin(v * 3.6 - p) * 7 * v + np.sin(v * 7 - p * 2) * 2.4 * v) * z
        def leaf(w, t, b=0): u = np.clip((v - b) / t, 0, 1); return (v >= b) & (v < b + t) & (np.abs(X - mid + .5) < w * z * np.sin(np.pi * np.clip(u, 0, 1) ** .62) ** .9 * (1 + .08 * np.sin(u * 9 + p)))
        for w, t, c in ((17, 1, 'b44a40'), (14.5, .93, 'ff9a30'), (9.5, .68, 'ffd048'), (5, .42, 'fff4b0')): o[leaf(w, t, 0)] = hexc(c)
        for a in (0, 1): # what comes loose at the top
            u = ((f % 6) / 6 + a * .5) % 1; m = oval(H, W, 36 + (9 if a else -8) * z + np.sin(p) * 2, H - 1 - (62 + u * 46) * z, (3.4 - u * 2) * z + .6, (5.5 - u * 3) * z + .6); o[m & (o[..., 3] == 0)] = hexc('ff9a30' if u < .5 else 'b44a40')
        out.append(o)
    return out, 36, 122, {}
WHO = dict(claw=claw, root=root, earth=earth, hill=frog, sword=sword, wave=wave, stare=stare, blaze=blaze)

def write(names):
    from move import sheets
    I = {'big/' + k: (*WHO[k]()[:3], None, None) for k in names}
    was = json.load(open(OUT + '/n-bosses.json')) if os.path.exists(OUT + '/n-bosses.json') else {}
    for k, (F, ax, ay, _, _) in I.items():
        n = k.split('/')[1]; H, W = F[0].shape[:2]; q = []; x = y = row = 0; at = []; MAXW = 1400
        for o in F:
            on = o[..., 3] > 0; ys, xs = np.nonzero(on.any(1))[0], np.nonzero(on.any(0))[0]; b = (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1); w, h = b[2] - b[0], b[3] - b[1]
            if x + w > MAXW: x, y, row = 0, y + row + 1, 0
            at.append((x, y, b)); q.append([int(x), int(y), int(w), int(h), int(b[0]), int(b[1])]); x += w + 1; row = max(row, h)
        S = np.zeros((y + row, max(a[0] + a[2][2] - a[2][0] for a in at), 4), np.uint8)
        for (sx, sy, b), o in zip(at, F): S[sy:sy + b[3] - b[1], sx:sx + b[2] - b[0]] = o[b[1]:b[3], b[0]:b[2]]
        Image.fromarray(S).quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f'{OUT}/n-bosses-{n}.png', optimize=True) if False else Image.fromarray(S).save(f'{OUT}/n-bosses-{n}.png', optimize=True)
        I[k] = dict(s=f'n-bosses-{n}', d=1, w=W, h=H, ax=ax, ay=ay, f=len(F), q=q, k='b')
    now = json.load(open(OUT + '/n-bosses.json')); ref = now.get('big/crescent') or {}; now.update({k: {**{a: b for a, b in ref.items() if a not in v}, **v} for k, v in I.items()})
    s = open(OUT + '/n-bosses.json').read(); open(OUT + '/n-bosses.json', 'w').write(json.dumps(now, separators=(',', ':') if '": ' not in s[:400] else None))
if __name__ == '__main__':
    N = sys.argv[2:] or list(WHO)
    if sys.argv[1] == 'write': write(N)
    else:
        for k in N:
            F = WHO[k]()[0]; S = Image.new('RGB', (sum(o.shape[1] + 8 for o in F[:12]), F[0].shape[0]), (100, 130, 150)); x = 0
            for o in F[:12]: i = Image.fromarray(o); S.paste(i, (x, 0), i); x += i.width + 8
            S.save(f'/tmp/g_{k}.png')
