"""The big still pictures: the title, by day and with the light lit. 1600 by 960 dots, the tip of the tower at (800, 330)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stages import *
from busts import disc
TW, TH, TIP = 1600, 960, 330
def widen(c, w, at, left, right, lap=40):
    """Like sides(), for any width, with column `at` of c in the middle."""
    import stages; was = stages.W_; stages.W_ = w
    try: pad = c; o, x = sides(pad, left, right, lap); return np.roll(o, 0), x
    finally: stages.W_ = was
def cap(o, a, x, y, light_):
    """The top of the big cloud where his picture stops: more of his own cloud, cut to a rounded top, with the light along its upper left."""
    src = samples(a[84:126, 212:262][::-1], a[36:110, 306:340][::-1]); src = np.concatenate([a[36:110, 306:340][::-1], np.zeros((74, 1, 4), np.uint8), F(a[36:110, 306:340])[::-1]], 1); t = quilt(src, 90, 70, top=np.concatenate([F(a[0:12, 304:324]), F(a[0:12, 304:324]), a[0:12, 299:349]], 1)[:, :90][::-1], n=26, lap=10, seed=4)[::-1]; H_t, w = t.shape[:2]; Y, X = np.mgrid[:H_t, :w]; m = np.zeros((H_t, w), bool); cx = 45
    for dx, dy, R in ((1, 2, 25), (-7, 22, 14), (10, 20, 16), (0, 34, 11), (-19, 9, 10), (22, 10, 10), (13, 33, 7)): m |= np.hypot(X - cx - dx, (H_t - Y) - dy) < R
    t[~m] = 0; e = m & ~np.roll(np.roll(m, 1, 0), 1, 1); e2 = m & ~np.roll(np.roll(m, 4, 0), 3, 1) & ~e; b = np.tile(BAY, (18, 32))[:H_t, :w]; t[e, :3] = light_; q = e2 & (b < .6); t[q, :3] = np.round((t[q, :3].astype(float) + np.array(light_) * 2) / 3); return stick(o, t, x - 45 + 3, y - H_t)
def cobbles(o, y0, path, horizon, near=1., seed=4):
    """Stones in rows that get bigger as they come towards you, laid over the road from row y0 down. path: middle and half width by row."""
    H_, W2 = o.shape[:2]; r = np.random.default_rng(seed); tones = [np.array(hexc(c)[:3], float) for c in ('84868f', '7c7e88', '8a8a8c', '92939a', 'a2a3a3', '8c8884', '747682', '9a9690')]; grout = np.array(hexc('4b4a58')[:3]); grass = [hexc(c)[:3] for c in ('3a5a38', '567a48', '7c9c5c')]; y = float(y0); n = noise(W2, H_ - y0 + 60, 30, seed); e = noise(W2, H_ - y0 + 60, 9, seed + 1) - .5; was = o.copy()
    Yg, Xg = np.mgrid[y0:H_, 0:W2]; cx, half = path(Yg); on_ = np.abs(Xg - cx) < half + e[:H_ - y0] * 26; q = o[y0:H_]; q[on_, :3] = grout; gr = on_ & (n[:H_ - y0] < .33); q[gr, :3] = np.array(grass)[r.integers(0, 3, gr.sum())]
    while y < H_:
        h = max(3.4, (y - horizon) * .036 * near); cx0, half0 = path(y); x = cx0 - half0 - 12 - r.random() * h * 2
        while x < cx0 + half0 + 12:
            w = h * (1.15 + r.random() * 1.0); hh = h * (.86 + r.random() * .2); mx, my = x + w / 2, y + h / 2 + (r.random() - .5) * h * .16; c = tones[int(r.integers(0, 8))] * (.94 + r.random() * .12); a, b, x0, x1 = int(max(y0, my - hh / 2 - 1)), int(min(H_, my + hh / 2 + 2)), int(max(0, x)), int(min(W2, x + w + 1))
            if a < b and x0 < x1 and not (y - y0 < 26 and r.random() > (y - y0) / 26):
                Y, X = np.mgrid[a:b, x0:x1]; u, v = (X - mx) / (w / 2 - .45), (Y - my) / (hh / 2 - .3); d = np.abs(u) ** 3.2 + np.abs(v) ** 3.2; m = (d < 1) & on_[a - y0:b - y0, x0:x1]; f = 1 - .13 * (v > .45) - .1 * (u > .62) + .12 * ((v < -.45) & (u < .7)) - .06 * (np.sin(X * 1.3 + Y * 2.1 + mx) > .8); p = o[a:b, x0:x1]; p[m, :3] = np.clip(np.round(c * f[m][:, None]), 0, 255)
            elif a < b and x0 < x1: m = on_[a - y0:b - y0, x0:x1]; o[a:b, x0:x1][m] = was[a:b, x0:x1][m]
            x += w
        y += h
    return o
def title_scene():
    d, n = pict('90'), pict('89'); out = []
    for a, top, stars in ((d, None, 0), (n, None, 1)):
        v, s_ = a[:, :178], a[:, 332:]; import stages; stages.W_ = TW + 200; w, x = sides(a, [v, F(s_), F(v)], [v, s_, F(v)], 40); stages.W_ = W_; w = w[:, x + 289 - TW // 2:x + 289 + TW // 2]; o = np.zeros((TH, TW, 4), np.uint8); o[TIP:TIP + 336] = w; out.append(o)
    day, night = out; X0 = TW // 2 - 289  # where his picture starts
    # the sky goes on up
    for o, deep, st in ((day, '587aa8', 0), (night, '0e1230', 500)):
        first = np.median(o[TIP:TIP + 4, 300:1300, :3].reshape(-1, 3), 0); a_ = np.array(hexc(deep)[:3], float); hexes = ' '.join('%02x%02x%02x' % tuple(int(v) for v in np.round(a_ + (first - a_) * t)) for t in np.linspace(0, 1, 8)); g = shaded(TW, TIP + 40, hexes, 1.2); r = np.random.default_rng(5)
        for _ in range(st): x, y = int(r.random() * TW), int(r.random() * (TIP - 10)); g[y, x, :3] = [[250, 244, 228], [170, 176, 220], [140, 146, 200]][int(r.integers(0, 3))]
        b = np.tile(BAY, (10, TW // 4)); keep = np.arange(40)[:, None] / 40 + (noise(TW, 40, 24, 3) - .5) * .7; X = np.arange(TW)[None]; keep = np.where(np.abs(X - TW // 2) < 26 + noise(TW, 40, 9, 8) * 22 + np.arange(40)[:, None] * 2, 9, keep); m = b < keep; o[:TIP] = g[:TIP]; q = o[TIP:TIP + 40]; q[~m] = g[TIP:][~m]
    tip = lambda a: (lambda c, L: (c.__setitem__(slice(None), np.where(((L[..., 0] < 62) | (L[..., 2] > 6) & (np.abs(np.arange(60)[None] - 30) < 7))[..., None], c, 0)), c)[1])(a[0:44, 259:319].copy(), lab(a[0:44, 259:319, :3]))
    for o, a, t in ((day, d, (246, 249, 253)), (night, n, (128, 116, 142))): cap(o, a, TW // 2, TIP, t)
    # more meadow at the front, and the road comes on down through it
    y = 328 + 122; y = TIP + 328; was = day.copy(); src = samples(d[264:298, 0:68], d[300:334, 98:170], d[300:334, 376:412]); q = day.copy(); q[y:] = 0; g = quilt(src, TW, TH - y + 16, top=day[y - 16:y], n=32, lap=12, seed=5); q[y - 16:] = g
    import stages; stages.H_ = TH; q = road(q, y, lambda r_: (X0 + 215 + 0 * r_, 132 + (r_ - y) * .7), even(d[292:336, 172:296]), was=was, rough=6); stages.H_ = 680; cobbles(q, y - 4, lambda r_: (X0 + 215, 132 + (r_ - y) * .7), TIP + 170); day[y - 16:] = q[y - 16:]
    dark = alike(light(day[y - 16:], (.42, .44, .62), .8), n[290:336], .5); b = np.tile(BAY, (4, TW // 4)); night[y:] = dark[16:]; k = night[y - 16:y]; m = b < np.arange(16)[:, None] / 16; k[m] = dark[:16][m]
    for o in (day, night):  # one signpost and three lamps are enough: grass over the ones the mirror made
        for x0, x1, dx in ((502, 540, 38), (1050, 1078, -28), (1078, 1106, -56)):
            c = o[584:660, x0 + dx:x1 + dx].copy(); g = np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1])[None] / 7 + (noise(x1 - x0, 76, 5, 9) - .5) * .9; k = g > .5; o[584:660, x0:x1][k] = c[k]
    return day, night
def name():
    """The game's name, in the title's own dots: the old letters one and a half times the size, cut in gold."""
    import subprocess, io
    a = np.array(Image.open(io.BytesIO(subprocess.check_output(['git', '-C', os.path.dirname(os.path.abspath(__file__)), 'show', '7547d1f:assets/img/game/logo.png']))).convert('RGBA')); lit = lambda q: (q[..., 3] > 0) & (q[..., 0] > 150)
    b = up2(up2(a)); s = 4 / 1.5; h, w = int(b.shape[0] / s), int(b.shape[1] / s); big = np.zeros((h, w), bool); L = lit(b)
    for y in range(h):
        for x in range(w): big[y, x] = L[int(y * s):int(np.ceil((y + 1) * s)), int(x * s):int(np.ceil((x + 1) * s))].mean() > .5
    small = lit(up2(a))[:36]; big[:20] = False; ys = np.where(big.any(1))[0]; gap = [y for y in range(ys.min(), h) if not big[y].any()][0]; big[:gap] = gap > ys.min() + 20 and big[:gap]; ys = np.where(big.any(1))[0]; big = big[ys.min():ys.max() + 1]; ss = np.where(small.any(1))[0]; k = small[ss.min():]; k = k[:np.where(~k.any(1))[0][0]] if (~k.any(1)).any() else k; xs = np.where(k.any(0))[0]; k = k[:, xs.min():xs.max() + 1]; xb = np.where(big.any(0))[0]; big = big[:, xb.min():xb.max() + 1]
    H, W = big.shape; o = np.zeros((k.shape[0] + 8 + H + 10, W + 12, 4), np.uint8); y0 = k.shape[0] + 9
    def put(m, x, y, to, deep):
        q = np.zeros(o.shape[:2], bool); q[y:y + m.shape[0], x:x + m.shape[1]] = m; fat = nd.binary_dilation(q, np.ones((3, 3)), iterations=1); low = fat.copy()
        for i in range(1, deep + 1): low |= np.roll(fat, i, 0)
        lay = lambda mm, c: (o.__setitem__((mm, slice(0, 3)), c), o.__setitem__((mm, 3), 255)); lay(nd.binary_dilation(low), hexc('120c24')[:3]); lay(low, hexc('5a2c14')[:3]); Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; from busts import tone
        v = .98 - (Y - y) / m.shape[0] * .9; c = tone(q.shape, v, to, .9); o[q, :3] = c[q]; up = q & ~np.roll(q, 1, 0) | q & ~np.roll(q, 1, 1); dn = q & ~np.roll(q, -1, 0) | q & ~np.roll(q, -1, 1); o[dn, :3] = hexc('a4601c')[:3]; o[up, :3] = hexc('fffbe0')[:3]; lay(fat & ~q, hexc('3a1c18')[:3])
    put(big, 5, y0, 'd08024 eca434 f8c44c fcdc74 fdeeac', 3); put(k, (W + 12 - k.shape[1]) // 2, 3, 'f4e4c0 fdf6e0', 1)
    for sx in (-1, 1):  # a line and a lozenge either side of the small words
        cx = (W + 12) // 2 + sx * (k.shape[1] // 2 + 12); yy = 3 + k.shape[0] // 2
        for i in range(-3, 4): r = 3 - abs(i); o[yy + i, cx - r - 1:cx + r + 2] = hexc('3a1c18'); 
        for i in range(-2, 3): r = 2 - abs(i); o[yy + i, cx - r:cx + r + 1] = hexc('f8c44c')
        x1, x2 = sorted((cx + sx * 6, cx + sx * 34)); o[yy - 1:yy + 2, x1 - 1:x2 + 1] = hexc('3a1c18'); o[yy, x1:x2] = hexc('ecb040')
    import palette; from moments import small as save_; o = palette.calm(o); save_(o, OUT + 'title-name.png'); return o
# ---- the two of you from head to toe, for "Who's going?": 150 dots tall
def onto(o, m, to, lo=34, hi=88):
    """These dots go on one ramp, by how light they are."""
    r = np.array([hexc(c)[:3] for c in to.split()]); L = lab(o[..., :3])[..., 0]; o[..., :3][m] = r[np.clip(((L[m] - lo) / (hi - lo) * len(r)).astype(int), 0, len(r) - 1)]; return o
FACE_T = {  # eyes, brows, nose and mouth, dot by dot: x, y, code. L lash, W white, D and I the eye, B brow, s and t shaded skin, m and l lips
    'her': [(28, 16, '..LLL'), (28, 17, '.LDDWL'), (28, 18, 'LWDIW'), (28, 19, '.WDIW'), (28, 20, '..II'), (28, 21, '..ss'), (39, 16, '.LL'), (39, 17, 'LWDL'), (39, 18, 'WDIL'), (39, 19, 'WDI'), (39, 20, '.I'), (39, 14, 'BBB'), (36, 22, 's'), (36, 23, 'ss'), (35, 25, 'mmm'), (36, 26, 'l')],
    'him': [(24, 17, 'BBBBB'), (33, 16, '.BBBB'), (33, 17, 'B....B'), (25, 19, 'LLLLL'), (25, 20, 'LWDI'), (25, 21, '.WDI'), (25, 22, '..I'), (34, 22, '..I'), (34, 19, 'LLLLLL'), (34, 20, '.WDIW'), (34, 21, '.WDI'), (30, 24, 's'), (30, 25, 'st'), (30, 28, 'mmmm'), (31, 30, 'ss')]}
INK_T = dict(L='2b1a18', W='f6ecd0', D='63402c', I='b57c34', B='8a5424', s='dc9a74', t='b87050', m='8a4a38', l='cf7460')
def talkers():
    """The two you can be, at Who's going: nobody's found the lantern yet, so nobody carries one."""
    import palette; from moments import neat, fig
    p = Pack('n-scenes'); Y, X = np.mgrid[:150, :64]; box = lambda *b: np.any([(X >= x) & (X < x1) & (Y >= y) & (Y < y1) for x, y, x1, y1 in b], 0)
    for who, (n, b) in {'her': ('01', (176, 62, 384, 548)), 'him': ('07', (84, 98, 462, 959))}.items():
        o = neat(fig(n, b, size=(b[3] - b[1]) / 150, twice=False), 20); o[box((0, 88, 16, 118), (0, 93, 21, 118)) if who == 'her' else box((0, 91, 17, 118))] = 0; raw = o.copy(); L = lab(raw[..., :3]); h = hue(L); C = np.hypot(L[..., 1], L[..., 2]); g, bl = raw[..., 1].astype(int), raw[..., 2].astype(int); on = o[..., 3] > 0
        sk = on & (L[..., 0] > 58) & (h > 30) & (h < 78) & (bl > g * .55); o = palette.calm(o)
        if who == 'her':
            face, cloth = box((29, 12, 43, 29)), box((9, 33, 24, 62), (25, 38, 53, 53), (50, 40, 64, 52)); neck = box((29, 28, 48, 38)); hair = on & box((0, 0, 64, 62)) & ~box((29, 28, 43, 44)) & ~sk & ~cloth & (h < 62) & (h > -30) & (C > 9) & ~box((22, 34, 54, 62)); red = on & box((29, 28, 43, 44)) & (h < 48) & (L[..., 0] < 62) & (raw[..., 0] > 90)
            pale = on & cloth & ((bl > g * .5) & (L[..., 0] > 60)); skin = sk & ~pale & ~box((0, 40, 6, 62)); onto(o, hair, '8a5424 b57c34 d4a24c e8c878', 24, 88); onto(o, red, '64202a 8e2f32 b44a40', 20, 58); boots = on & (Y > 109) & (h < 70)
        else:
            face, pale = box((26, 15, 42, 32)), on & (bl > g * .55) & (L[..., 0] > 58) & box((12, 36, 25, 68), (44, 36, 64, 68), (25, 33, 30, 42), (37, 33, 44, 39)); skin = sk & ~pale & ~box((0, 112, 64, 150)) & ~(box((0, 0, 64, 13))); hair = on & box((0, 0, 64, 33)) & ~sk & ~box((25, 28, 40, 33)) & (h < 66) & (C > 8); onto(o, hair, '5c3418 8a5424 b57c34 d4a24c e8c878', 20, 88); boots = on & (Y > 116) & (h < 75) & (C > 8); red = on & box((26, 33, 41, 53)) & (h < 48) & (raw[..., 0] > 90) & ~skin; onto(o, red, '64202a 8e2f32 b44a40', 20, 58)
        onto(o, pale, '8f7a5e b59c78 d3bd94 ead9b4 f6ecd0', 40 if who == 'her' else 52, 92); onto(o, skin, '8a4a38 b87050 dc9a74 f0c09c f0c09c', 36, 86); onto(o, boots, '2b1a18 452b22 63402c 855a3a a67a50', 14, 64)
        fc = face & (skin | (on & ~hair & (Y > 16))); jaw = {'her': {25: (30, 42), 26: (31, 41), 27: (32, 40), 28: (34, 39)}, 'him': {27: (27, 41), 28: (28, 40), 29: (29, 39), 30: (31, 38), 31: (33, 36)}}[who]; keep_ = np.ones((150, 64), bool)
        for y_, (a_, b_) in jaw.items(): keep_[y_] = (X[0] >= a_) & (X[0] < b_)
        fc &= nd.binary_opening(nd.binary_closing(np.pad(fc, 3)), iterations=1)[3:-3, 3:-3]; out_ = face & ~keep_ & (Y > 24) & on; o[..., :3][out_] = np.where(sk[out_][:, None], hexc('8e2f32' if who == 'her' else '8a5424')[:3], o[..., :3][out_]); fc &= keep_; o[..., :3][fc] = hexc('f0c09c')[:3]; low = fc & ~np.roll(fc, -1, 0) & (Y > 24); o[..., :3][low] = hexc('dc9a74')[:3]
        for x, y, row in FACE_T[who]:
            for i, c in enumerate(row): c != '.' and o.__setitem__((y, x + i), hexc(INK_T[c]))
        H_t, w = o.shape[:2]; fr = []
        for f in range(4):
            q = np.zeros((H_t + 4, w + 12, 4), np.uint8); a = o.copy(); d = (0, 1, 1, 0)[f]; cut = int(H_t * .56)  # they breathe
            q[4 + d:4 + d + cut, 6:6 + w] = a[:cut]; q[4 + cut + d:4 + H_t, 6:6 + w] = a[cut + d:]; fr.append(q)
        p.add('fight/hero-' + who, fr, (w + 12) // 2, H_t + 3, acts={k: [0, 4, 2] for k in ('idle', 'talk', 'glad', 'sad', 'surprised', 'worried')}); np.save(f'/tmp/scenes_tk_{who}.npy', o)
    p.write(300)
if __name__ == '__main__' and sys.argv[1:] == ['talkers']: talkers(); sys.exit()
if __name__ == '__main__':
    name(); d, n = title_scene(); import palette; from moments import small; small(palette.view(d, False), OUT + 'title-day.png'); small(palette.view(light(n, (1, 1, 1), .92)), OUT + 'title-night.png')
