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
def title_scene():
    d, n = pict('90'), pict('89'); out = []
    for a, top, stars in ((d, None, 0), (n, None, 1)):
        v, s_ = a[:, :178], a[:, 332:]; import stages; stages.W_ = TW + 200; w, x = sides(a, [v, F(s_), F(v)], [v, s_, F(v)], 40); stages.W_ = W_; w = w[:, x + 289 - TW // 2:x + 289 + TW // 2]; o = np.zeros((TH, TW, 4), np.uint8); o[TIP:TIP + 336] = w; out.append(o)
    day, night = out; X0 = TW // 2 - 289  # where his picture starts
    # the sky goes on up
    for o, deep, st in ((day, '2f6cc4', 0), (night, '0e1230', 500)):
        first = np.median(o[TIP:TIP + 4, 300:1300, :3].reshape(-1, 3), 0); a_ = np.array(hexc(deep)[:3], float); hexes = ' '.join('%02x%02x%02x' % tuple(int(v) for v in np.round(a_ + (first - a_) * t)) for t in np.linspace(0, 1, 8)); g = shaded(TW, TIP + 40, hexes, 1.2); r = np.random.default_rng(5)
        for _ in range(st): x, y = int(r.random() * TW), int(r.random() * (TIP - 10)); g[y, x, :3] = [[250, 244, 228], [170, 176, 220], [140, 146, 200]][int(r.integers(0, 3))]
        b = np.tile(BAY, (10, TW // 4)); keep = np.arange(40)[:, None] / 40 + (noise(TW, 40, 24, 3) - .5) * .7; X = np.arange(TW)[None]; keep = np.where(np.abs(X - TW // 2) < 26 + noise(TW, 40, 9, 8) * 22 + np.arange(40)[:, None] * 2, 9, keep); m = b < keep; o[:TIP] = g[:TIP]; q = o[TIP:TIP + 40]; q[~m] = g[TIP:][~m]
    tip = lambda a: (lambda c, L: (c.__setitem__(slice(None), np.where(((L[..., 0] < 62) | (L[..., 2] > 6) & (np.abs(np.arange(60)[None] - 30) < 7))[..., None], c, 0)), c)[1])(a[0:44, 259:319].copy(), lab(a[0:44, 259:319, :3]))
    for o, a, t in ((day, d, (246, 249, 253)), (night, n, (128, 116, 142))): cap(o, a, TW // 2, TIP, t)
    # more meadow at the front, and the road comes on down through it
    y = 328 + 122; y = TIP + 328; was = day.copy(); src = samples(d[264:298, 0:68], d[300:334, 98:170], d[300:334, 376:412]); q = day.copy(); q[y:] = 0; g = quilt(src, TW, TH - y + 16, top=day[y - 16:y], n=32, lap=12, seed=5); q[y - 16:] = g
    import stages; stages.H_ = TH; q = road(q, y, lambda r_: (X0 + 215 + 0 * r_, 132 + (r_ - y) * .7), even(d[286:336, 130:300]), was=was, rough=6); stages.H_ = 680; day[y - 16:] = q[y - 16:]
    dark = alike(light(day[y - 16:], (.42, .44, .62), .8), n[290:336], .5); b = np.tile(BAY, (4, TW // 4)); night[y:] = dark[16:]; k = night[y - 16:y]; m = b < np.arange(16)[:, None] / 16; k[m] = dark[:16][m]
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
    Image.fromarray(o).save(OUT + 'title-name.png'); slim(OUT + 'title-name.png', 40); return o
# ---- the two of you from head to toe, for "Who's going?": 150 dots tall
def talkers():
    from moments import fig, tucked, neat, flame, sway
    p = Pack('n-scenes'); R_ = {'her': ('01', (176, 62, 384, 548), (28, 26, 14, 14)), 'him': ('07', (84, 98, 462, 959), (22, 24, 16, 24))}
    for who, (n, b, sc) in R_.items():
        o = neat(fig(n, b, size=(b[3] - b[1]) / 150, twice=False), 20)
        if who == 'her': o = tucked(o, 999, (24, 43, 26, 11))
        x, y, w, h = sc; c = o[y:y + h, x:x + w]; L = lab(c[..., :3]); r, g, b_ = (c[..., i].astype(int) for i in range(3)); m = (c[..., 3] > 0) & (r > g * 2.3) & (r > b_ * 1.9) & (r > 60); hi = np.percentile(L[..., 0][m], 45); c[m & (L[..., 0] >= hi), :3] = (217, 89, 76); c[m & (L[..., 0] < hi), :3] = (168, 58, 66); H_t, w = o.shape[:2]; fr = []
        for f in range(4):
            q = np.zeros((H_t + 4, w + 12, 4), np.uint8); a = o.copy(); d = (0, 1, 1, 0)[f]; cut = int(H_t * .56)  # they breathe
            top = a[:cut]; q[4 + d:4 + d + cut, 6:6 + w] = top; q[4 + cut + d:4 + H_t, 6:6 + w] = a[cut + d:]; fr.append(q)
        p.add('fight/hero-' + who, fr, (w + 12) // 2, H_t + 3, acts={k: [0, 4, 2] for k in ('idle', 'talk', 'glad', 'sad', 'surprised', 'worried')}); show(fr[:2], f'/tmp/talk-{who}.png', up=4, cols=2)
    p.write(300)
if __name__ == '__main__' and sys.argv[1:] == ['talkers']: talkers(); sys.exit()
if __name__ == '__main__':
    name(); d, n = title_scene(); save(d, 'title-day', 150); save(n, 'title-night', 150)
