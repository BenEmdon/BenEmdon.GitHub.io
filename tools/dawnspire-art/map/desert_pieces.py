"""The desert's standing pieces, at the map's dots (24 to a square, the heroine 56 tall). Mochi's sheet gives the drawing, repixel.py the dots; the gate, walls, guards, ribs and tall grass are drawn here in the sheet's own tones.
python3 desert_pieces.py SHEET.webp STAIRS.webp [LOOK.png]"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', 'lift')]
from repixel import *
import mapkit, desert
from mapkit import Art, bricks, T, rgb, lit, noise
from desert import slab, worn, bite, bez
PER = 2.1
T['sand'] = np.array([rgb(c) for c in '3d1f1f 784930 9d6a44 c99258 e6b473 fbe0a0'.split()]); T['stone'] = T['sand']; T['pale'] = np.array([rgb(c) for c in '3d1f1f 8c5a3c c08a54 dfaa68 efc27f fde5aa'.split()])
T['grass'] = np.array([rgb(c) for c in '312c12 544f18 877821 b89c2e e0c244 f4e07c'.split()]); T['gold'] = np.array([rgb(c) for c in '3d1f1f 7c4814 b0761c dca030 fad65c fff2a8'.split()])
def poly(q, *P):
    i = Image.new('1', (q[2] - q[0], q[3] - q[1])); import PIL.ImageDraw as D
    for p in P: D.Draw(i).polygon([(float(x), float(y)) for x, y in p], fill=1)
    return np.array(i)
def rockmask(c, t=12, close=3):
    """Grey stone on the grey sheet."""
    f = c.astype(float); d = np.abs(f - np.array((47, 48, 50))).max(-1); m = (d > t) & ((f.mean(-1) > 50) | ((f[..., 0] - f[..., 1]) > 7)); m = nd.binary_closing(np.pad(m, 6), iterations=close)[6:-6, 6:-6]; m = nd.binary_opening(nd.binary_fill_holes(m), iterations=2); l, n = nd.label(m); s = nd.sum(m, l, range(1, n + 1)); return np.isin(l, 1 + np.where(s > .15 * s.max())[0])
def trim(o): ys, xs = np.where(o[..., 3] > 0); return o[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
def lum(c): return np.asarray(c, float) @ [.3, .59, .11]
def unhalo(o, to='4a2c22', far=26):
    """The sheet's own grey, seen through a thing, becomes a warm dark."""
    c = o[..., :3].astype(int); g = (o[..., 3] > 0) & (np.abs(c - np.array((47, 48, 50))).max(-1) < far) & (c.max(-1) - c.min(-1) < 14); o[g, :3] = rgb(to); return o
def stamp(o, x, y, rows, key):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in key: o[y + j, x + i, :3] = rgb(key[ch]); o[y + j, x + i, 3] = 255
def few(o, n=12):
    """No more than n tones."""
    m = o[..., 3] > 0; c = np.unique(o[m][:, :3], axis=0)
    if len(c) > n:
        P = tones(o[m][:, :3], n); d = ((lab(o[m][None, :, :3])[0][:, None] - lab(P[None])[0][None]) ** 2).sum(-1); o[m, :3] = P[d.argmin(-1)]
    return o
FACE = ['hhhhhhhhhllss', 'hHhhhhhhllsss', 'hhDDDhhlDDDsm', 'hhhhhhHlsssss', 'hhhDDhHlDDssm', 'hDDDshHlsDDDs', 'hHhhhhHlsslsm', 'lHhhhhHmsllsm', 'lhhhhhhllllsm', '.lhhDDDDDlsm.', '.llhhlllssm..', '..lhhhhlsm...', '...lllssm....']
STONE = dict(D='57301f', m='7c4c34', s='a9764a', l='cf9a5e', h='eec07e', H='fde5aa')
def statue(o):
    o = trim(o); stamp(o, 18, 25, FACE, STONE); return o
def turned(o, reach=6.):
    """The same statue facing the other way: its shapes change sides, the light doesn't."""
    m = o[..., 3] > 0; f = o[:, ::-1].copy(); mf = f[..., 3] > 0; L = lum(o[..., :3]); F = lum(f[..., :3]); blur = lambda v, k: nd.gaussian_filter(np.where(k, v, 0), reach) / np.maximum(nd.gaussian_filter(k.astype(float), reach), .02)
    want = F - blur(F, mf) * .85 + blur(L, m) * .85; P = np.unique(o[m][:, :3], axis=0).astype(float); sat = lambda c: (c[..., 0] - c[..., 2]) / np.maximum(c[..., 0], 1); hue = lambda c: (c[..., 1] - c[..., 2]) / np.maximum(c[..., 0], 1)
    ed = mf & ~nd.binary_erosion(mf, np.ones((3, 3))); d = np.abs(want[..., None] - lum(P)) + 260 * np.abs(sat(f[..., :3].astype(float))[..., None] - sat(P)) * (np.abs(hue(f[..., :3].astype(float))[..., None] - hue(P)) + .3); g = lambda c: (c[..., 1] - c[..., 2] > .36 * c[..., 0]); G = g(f[..., :3].astype(int)); d += 900 * (G[..., None] != g(P)); c = P[d.argmin(-1)]; q = mf & ~ed; f[q, :3] = c[q]; return f
# ---- drawn here
def guard(a, cx, foot, s):
    """A guard cut into the wall: seen from the front, a striped cloth on his head, hands on a spear. Three tones on a dark ground."""
    P = lambda *p: a.poly(*[(cx + x, foot - y) for x, y in p]); k = 'sand'
    def cut_(m, mid=3.1, w=5.): u = nd.distance_transform_edt(m); a.part(m, k, v=np.where(m & ~np.roll(m, (1, 1), (0, 1)) | (m & ~np.roll(m, 1, 1)), 4.9, np.where(m & (~np.roll(m, -1, 1) | ~np.roll(m, -2, 1)), 2.1, mid)), line=1.)
    x = 9 * s; a.part(a.box(cx + x - 1, foot - 45, cx + x + 1, foot), k, v=np.where(a.X < cx + x, 4.8, 2.4), line=1.); a.part(P((x - 3, 45), (x, 52), (x + 3, 45)), k, v=np.where(a.X < cx + x, 4.9, 2.4), line=1.)
    cut_(P((-6, 0), (-1, 0), (-1, 15), (-5, 15))); cut_(P((1, 0), (6, 0), (5, 15), (1, 15)), 2.8); cut_(P((-7, 12), (7, 12), (5, 25), (-5, 25)), 3.6)
    a.part(P((-2, 10), (2, 10), (1.5, 24), (-1.5, 24)), k, v=np.where(a.X < cx, 4.9, 3.6), line=1.6); a.v[a.box(cx - 5, foot - 26, cx + 5, foot - 24)] = 1.6
    cut_(P((-5, 25), (5, 25), (8, 36), (-8, 36)), 4.); cut_(P((-9, 37), (-5, 37), (-5, 24), (-7, 21), (-10, 23), (-10, 33)) if s > 0 else P((9, 37), (5, 37), (5, 24), (7, 21), (10, 23), (10, 33)), 3.6)
    cut_(P((5 * s, 37), (9 * s, 36), (12 * s, 28), (9 * s, 26), (6 * s, 29)), 3.8)
    hc = P((-5, 49), (5, 49), (8, 34), (3, 33), (-3, 33), (-8, 34)); a.part(hc, k, v=np.where((a.Y - foot) % 3 == 0, 1.6, np.where(a.X < cx + 2, 4.4, 3.)), line=1.); f = P((-3, 36), (3, 36), (4, 40), (4, 46), (-4, 46), (-4, 40)); a.part(f, k, v=np.where(a.X < cx + 1, 4.9, 3.6), line=1.2)
    for e in (-3, 1): a.v[a.box(cx + e, foot - 42, cx + e + 2, foot - 41)] = 1.
    a.v[a.box(cx - 1, foot - 38, cx + 2, foot - 37)] = 1.4
def front(a, m, seed, dark=0.): xs = np.where(m.any(0))[0]; bricks(a, m, 'sand', (8, 9, 8, 10), seed, (11, 20), base=np.interp(a.X, [xs[0], xs[-1]], [3.2, 2.5]) - dark, var=.5)
def sun_():
    a = Art(74, 26); c = 37
    for s in (-1, 1):
        for j, (l, h) in enumerate(((33, 4), (27, 4), (20, 4))): y = 7 + j * 4; a.part(a.poly((c + s * 8, y - 1), (c + s * l, y - 3 + j), (c + s * (l + 1), y - 1 + j), (c + s * (l - 5), y + h - 1), (c + s * 8, y + h)), 'gold', v=(4.4 - j * .75) - (.5 if s > 0 else 0))
    a.part(a.oval(c, 13, 11, 11), 'gold', n=a.ball(c, 13, 13, 13, .85), add=.3); i = a.oval(c, 13, 6, 6); a.v[i & ~a.oval(c, 13, 5, 5)] = 1.6; a.part(a.oval(c - .5, 12.5, 2.6, 2.6), 'gold', v=5.2, line=1.5); return trim(a.finish())
def gate(top, sun):
    """The way on. top: the roof as Mochi drew it, 168 wide. An opening of 3 squares, 66 high, that you see and walk through: 7 squares wide in all."""
    W, O, F = 168, 72, 90; h0 = top.shape[0]; a = Art(W + 8, h0 + F + 4); x0, foot = 4, h0 + F + 1; y0 = foot - F; ix = x0 + (W - O) // 2; lb = foot - 66
    for s, x in ((1, x0), (-1, ix + O)):
        w = (W - O) // 2; front(a, a.box(x, y0, x + w, foot), 5 + s); n = a.box(x + 10, y0 + 14, x + w - 10, foot - 14); a.part(n, 'sand', v=1.9, line=False); a.v[a.box(x + 10, y0 + 14, x + w - 10, y0 + 17)] = 1.; a.v[a.box(x + 10, y0 + 14, x + 12, foot - 14)] = 1.; a.v[a.box(x + 10, foot - 15, x + w - 10, foot - 14)] = 4.9; a.v[a.box(x + w - 11, y0 + 16, x + w - 10, foot - 14)] = 4.4; guard(a, x + w // 2 - s * 1, foot - 16, s)
        a.part(a.box(x - (s > 0), foot - 9, x + w + (s < 0), foot), 'pale', v=np.interp(a.X, [x, x + w], [3.9, 3.]) ); a.v[a.box(x - 1, foot - 9, x + w + 1, foot - 8) & (a.v >= 0)] = 5.
        for q in (x + 15, x + 33): a.v[a.box(q, foot - 8, q + 1, foot)] = 1.2
    # how thick it is: the left tower's inner side turns from the light, the right one's faces it; the lintel's underside is the darkest
    a.part(a.poly((ix, lb), (ix + 7, lb + 5), (ix + 7, foot - 7), (ix, foot)), 'sand', v=np.interp(a.Y, [lb, foot], [.9, 1.7])); a.part(a.poly((ix + O - 7, lb + 5), (ix + O, lb), (ix + O, foot), (ix + O - 7, foot - 7)), 'sand', v=np.interp(a.Y, [lb, lb + 26, foot], [1.4, 3.6, 4.3]))
    for j, y in enumerate(range(lb + 13, foot - 6, 11)): a.v[a.box(ix, y, ix + 7, y + 1)] = .9; a.v[a.box(ix + O - 7, y + 4, ix + O, y + 5)] = 1.6
    bricks(a, a.box(ix - 8, y0 + 2, ix + O + 8, lb), 'pale', (lb - y0 - 2,), 9, (25, 33), base=np.interp(a.X, [ix, ix + O], [3.4, 2.7]), var=.25); a.part(a.poly((ix, lb), (ix + O, lb), (ix + O - 7, lb + 5), (ix + 7, lb + 5)), 'sand', v=.9, line=False); a.v[a.box(ix - 8, lb - 1, ix + O + 8, lb)] = 1.
    a.v[a.box(x0, y0, x0 + W, y0 + 3) & (a.v >= 0)] = 1.; a.dark(a.box(x0, y0 + 3, x0 + W, y0 + 5), .8)
    o = a.finish(); o[h0 + 1 - h0:h0 + 1, x0:x0 + W] = np.where(top[..., 3:] > 0, top, o[1:h0 + 1, x0:x0 + W]); k = sun[..., 3] > 0; y, x = h0 + 2, x0 + (W - sun.shape[1]) // 2; q = o[y:y + sun.shape[0], x:x + sun.shape[1]]; q[k] = sun[k]
    o = trim(o); return o, dict(ax=o.shape[1] / 2, ay=o.shape[0], foot=(7, 1), walk=True, open=3, high=66, deep=2)
def tuft(kind, seed, w, h, sw, ears):
    """One clump of the tall grass; the wind moves the tips, the foot stays. ears: how many seed heads."""
    p = desert.grass(kind, seed, sw, w=w, h=h); o = np.pad(p.o, ((14, 0), (6, 6), (0, 0))); ax, ay = p.ax + 6, p.ay + 14
    for i in range(ears):
        x = ax + (-9, 11)[i]; t = ay - h * (1.16, 1.04)[i]; X = x + (-3, 4)[i] + sw * 1.3; q = bez([(x, ay - h * .55), (x + (X - x) * .3, ay - h * .85), (X, t)], 40)
        for a_, b_ in q: y_, x_ = int(b_), int(a_); o[y_, x_] = (*rgb('877821'), 255); o[y_, x_ + 1] = (*rgb('544f18'), 255) if o[y_, x_ + 1, 3] == 0 else o[y_, x_ + 1]
        stamp(o, int(X) - 2, int(t) - 9, ['..k..', '.kHk.', '.HHm.', 'kHhmk', 'kHhmk', 'kHhmk', 'khhmk', '.hmk.', '.kk..'], dict(k='6a5a34', H='fff6da', h='f0dfae', m='c4a870'))
    ys, xs = np.where(o[..., 3] > 0); return o, dict(ax=ax, ay=ay)
def wall(n, tall, deep, seed, left=False, right=False, up=0, k='pale'):
    """A run of n squares. Pale top, brick face. left/right: it ends there; without that it joins the next one. up: squares its right end runs on up the screen."""
    U = up * 24; w = n * 24; a = Art(w + 4, tall + deep + U + 4); x0, foot = 2, tall + deep + U + 2; yt = foot - tall; r = np.random.default_rng(seed); X0, X1 = x0 - (0 if left else 2), x0 + w + (0 if right else 2)
    front(a, a.box(X0, yt, X1, foot), seed); 
    if up: lid = a.box(X0, yt - deep, X1, yt) | a.box(x0 + w - 24, 0, X1, yt)
    else: lid = a.box(X0, yt - deep, X1, yt)
    a.part(lid, k, v=3.95, line=False); x = x0 + (0 if left else -int(r.integers(4, 14))); 
    while x < X1:
        sw = int(r.integers(20, 31)); q = a.box(x, yt - deep, x + sw, yt) & lid; a.v[q] += r.choice([-.45, 0, .2, .5]); a.v[a.box(x, yt - deep, x + 1, yt) & lid] = 2.; a.v[a.box(x + 1, yt - deep + 1, x + 2, yt - 1) & lid] = 5.; x += sw
    for y in range(yt - deep, 0, -23): q = a.box(x0 + w - 24, y - 23, X1, y) & lid; a.v[q] = 3.95 + r.choice([-.45, 0, .45]); a.v[a.box(x0 + w - 24, y - 1, X1, y) & lid] = 2.; a.v[a.box(x0 + w - 24, y, X1, y + 1) & lid] = 5.
    t = noise(a.h, a.w, 7, seed + 3) + .5 * noise(a.h, a.w, 3, seed + 4); a.v[lid & (t > .95) & (a.v > 3)] += .8; a.v[lid & (t < -1.) & (a.v > 3)] -= .7; a.v[a.box(X0, yt - 1, X1, yt) & lid] = 5.2; a.v[a.box(X0, yt, X1, yt + 1)] = 1.; a.dark(a.box(X0, yt + 1, X1, yt + 3), .7); a.part(a.box(X0, foot - 4, X1, foot), 'sand', v=2.3); 
    if not left: a.v[:, :x0] = np.where(a.v[:, :x0] >= 0, a.v[:, :x0], -1)
    worn(a, a.box(x0 + 3, yt - deep + 3, x0 + w - 6, yt - 5), seed, max(1, n // 2)); o = a.finish()
    return o[:, x0:x0 + w], dict(ax=w / 2, ay=foot, foot=(n, 1), blocks=True, sight=tall > 24)
def ribs():
    p = desert.ribs(); return trim(p.o), dict(foot=(2, 1), low=True)
def fallen():
    """A column on its side, broken off at the far end, its foot towards us."""
    a = Art(74, 50); A, B, R = np.array((18., 31.)), np.array((58., 15.)), 11.; d = (B - A) / np.linalg.norm(B - A); n = np.array((-d[1], d[0])); X, Y = a.X + .5 - A[0], a.Y + .5 - A[1]; u, v = X * d[0] + Y * d[1], (X * n[0] + Y * n[1]) / R; L = np.linalg.norm(B - A); r = np.random.default_rng(4); end = L + 2.5 * np.sin(v * 5) - 3 * np.abs(v)
    m = (np.abs(v) < 1) & (u > 0) & (u < end); t = np.interp(v, [-1, -.7, -.2, .3, 1], [3.6, 4.6, 3.9, 2.7, 1.5]); a.part(m, 'sand', v=t); 
    for q in (-.62, -.2, .22, .62): a.v[m & (np.abs(v - q) < .055) & (u > 6)] = 1.7 if q > 0 else 2.6
    for q in (17, 31): a.v[m & (np.abs(u - q) < .6)] = 1.3
    a.v[m & (u > end - 2.2)] = 1.8
    e = lambda k, o=0.: ((X * d[0] + Y * d[1] + o) / (5.5 * k)) ** 2 + (v / k * (R / 11.)) ** 2 < 1; rim = e(1.16, 0) ; a.part(rim | ((np.abs(v) < 1.16) & (u > 0) & (u < 5)), 'sand', v=np.interp(v, [-1, 0, 1], [4.6, 3.4, 1.7])); a.part(e(1.1, 1.), 'pale', v=np.where(X - Y > 2, 3.3, 4.3), line=1.4); a.v[e(.62, 1.) & ~e(.5, 1.)] = 1.8
    o = trim(a.finish()); return o, dict(foot=(3, 1), low=True, blocks=True)
def pillar(tall=34):
    a = Art(34, tall + 34); f = tall + 31; front(a, a.box(4, f - tall, 30, f), 3); a.part(a.box(2, f - 6, 32, f), 'sand', v=np.interp(a.X, [2, 32], [3.8, 2.4])); slab_ = a.box(2, f - tall - 25, 32, f - tall + 3); a.part(slab_, 'pale', v=4.1); a.v[a.box(2, f - tall - 3, 32, f - tall + 3)] = 3.; a.v[a.box(2, f - tall - 4, 32, f - tall - 3)] = 5.2; i = a.box(7, f - tall - 21, 27, f - tall - 8); a.v[i] = 3.4; a.v[i & ~np.roll(i, (1, 1), (0, 1))] = 1.8; a.v[a.box(7, f - tall - 8, 28, f - tall - 7)] = 5.2; o = trim(a.finish()); return o, dict(foot=(1, 1), blocks=True)
BOX = dict(palm1=(45, 870, 310, 1090), palm2=(405, 895, 560, 1085), palm3=(618, 925, 757, 1079), well=(265, 625, 415, 805), statue=(720, 88, 838, 310), wall_old=(428, 122, 688, 310), low_old=(46, 464, 246, 536), pillar_low=(286, 440, 392, 536), steps_low=(432, 455, 585, 555), column=(616, 394, 693, 536), column_broken=(722, 430, 786, 536), stairs_down=(42, 632, 202, 803), stall=(474, 652, 644, 801), jar_round=(678, 733, 728, 800), jar_tall=(781, 725, 821, 800), cactus=(850, 962, 944, 1087), cactus_ball=(1016, 1032, 1070, 1088), cactus_pear=(1101, 1001, 1178, 1088),
    rock_lean=(48, 1183, 194, 1328), rock_two=(241, 1214, 392, 1328), rock_dome=(436, 1226, 586, 1328), rock_stack=(624, 1186, 738, 1328), rock_spire=(772, 1170, 878, 1328), brown_stack=(53, 1423, 145, 1522), brown_spire=(190, 1406, 292, 1522), grey_lean=(338, 1432, 430, 1522), grey_two=(481, 1438, 585, 1522), grass_a=(66, 1623, 174, 1719), grass_b=(262, 1618, 368, 1719), grass_ears=(456, 1598, 564, 1719), grass_low=(653, 1648, 758, 1719), bush=(820, 1638, 922, 1719), golem=(995, 1580, 1135, 1720), teapot=(1235, 1600, 1385, 1720))
CUT = dict(bowl=((866, 738, 934, 806), [[(33.4 + 24.5 * np.cos(t), 33.8 + 21 * np.sin(t)) for t in np.linspace(0, 6.28, 40)]]),
    cow_skull=((998, 732, 1090, 806), [[(3, 6), (5, 14), (10, 19), (27, 20), (30, 19), (60, 19), (74, 21), (82, 15), (85, 9), (88, 11), (87, 19), (80, 27), (66, 29), (64, 33), (62, 42), (58, 52), (55, 59), (50, 62), (40, 62), (35, 58), (33, 50), (30, 42), (28, 28), (15, 28), (6, 22), (3, 12)]]),
    small_round=((624, 1470, 688, 1526), [[(20, 8), (28, 6.5), (38, 7), (46, 13), (50, 24), (52, 34), (48, 40), (36, 42.5), (22, 41), (13, 37), (12, 28), (15, 18)]]), small_spire=((720, 1452, 784, 1526), [[(30, 4), (34, 8), (38, 20), (44, 30), (48, 42), (51, 52), (53, 60), (50, 62.5), (22, 63), (11, 63), (12, 53), (17, 42), (23, 36), (23, 20), (27, 10)]]),
    small_two=((815, 1466, 881, 1526), [[(20, 3), (22, 8), (28, 11), (28, 20), (31, 24), (31, 40), (28, 46), (16, 49), (9, 45), (7, 38), (14, 24), (18, 10)], [(42, 22), (50, 18), (54, 18), (55, 27), (57, 33), (56, 44), (48, 49), (40, 48), (36, 43), (37, 30)]]), small_nub=((917, 1472, 978, 1526), [[(24, 6), (31, 4), (34, 10), (41, 13), (48, 21), (48, 27), (42, 31), (34, 32.5), (22, 32), (17, 27), (16, 15)]]))
FOOT = dict(well=(2, 1), statue=(2, 1), wall_old=(5, 1), low_old=(4, 1), pillar_low=(2, 1), steps_low=(3, 1), stairs_down=(3, 1), stall=(3, 1), rock_lean=(2, 1), rock_two=(3, 1), rock_dome=(3, 1), rock_stack=(2, 1), rock_spire=(2, 1), golem=(2, 1), teapot=(2, 1), brown_stack=(2, 1), brown_spire=(2, 1), grey_two=(2, 1), grey_lean=(2, 1), column_fallen=(2, 1), grass_a=(2, 1), grass_b=(2, 1), grass_ears=(2, 1), grass_low=(2, 1), bush=(2, 1))
AX = dict(palm1=.62, palm2=.37, palm3=.58)            # where the trunk stands, as a part of the width
if __name__ == '__main__':
    b = np.asarray(Image.open(sys.argv[1]).convert('RGB')); s = np.asarray(Image.open(sys.argv[2]).convert('RGB')); S = Sheet(); at = lambda im, q: im[q[1]:q[3], q[0]:q[2]]
    for n, q in BOX.items():
        c = at(b, q); m = rockmask(c) if n in ('brown_spire', 'grey_lean', 'grey_two', 'brown_stack') else off_dark(c); o = unhalo(trim(repixel(c, m, PER, 12)))
        if n == 'statue': o = statue(o)
        if n == 'stall': h, w = o.shape[:2]; y = int(h * .43); o[y:, w - 14:] = o[y:, :14][:, ::-1]
        soft = n.startswith(('grass', 'bush')); card = dict(foot=FOOT.get(n, (1, 1)))
        if n in ('grass_a', 'grass_b', 'grass_ears', 'bush'): card['hides'] = True
        elif n in ('steps_low', 'stairs_down'): card['walk'] = True
        elif not soft: card['blocks'] = True
        if n in ('jar_round', 'jar_tall', 'cactus_ball', 'low_old'): card['low'] = True
        if n in AX: card['ax'] = o.shape[1] * AX[n]
        S.add(n, few(o), **card)
        if n == 'statue': S.add('statue_right', few(turned(o)), **card)
    for n, (q, P) in CUT.items(): S.add(n, few(trim(repixel(at(b, q), poly(q, *P), PER, 10))), foot=FOOT.get(n, (1, 1)), low=True, blocks=n != 'bowl')
    warm = lambda c: np.clip(c * np.array([1.0, .985, .92]), 0, 255).astype(np.uint8); STEP = np.array([rgb(x) for x in '1c1016 2e1711 4a2a20 6a4030 86563c a2704a c08c58 d8a566 eabd7c f6d494 fdeab6'.split()], np.uint8)
    for n, q, h in (('stairs_up', (494, 94, 866, 624), 8), ('stairs_broken', (48, 740, 438, 1268), 8), ('stairs_landing', (494, 740, 866, 1262), 8)):
        c = at(s, q); f = c.astype(int); m = nd.binary_opening((np.abs(f - 62).max(-1) > 12), iterations=2); m = nd.binary_fill_holes(nd.binary_closing(m, iterations=2)); l, k = nd.label(m); z = nd.sum(m, l, range(1, k + 1)); m = np.isin(l, 1 + np.where(z > 400)[0]); o = trim(repixel(warm(c), m, 3.72, pal=STEP)); S.add(n, few(o), foot=(4, 5), walk=n != 'stairs_broken', blocks=n == 'stairs_broken')
    c = at(b, (47, 62, 382, 201)); top = repixel(c, np.ones(c.shape[:2], bool), 335 / 168., 11)[:, :168]; k = [y for y in range(top.shape[0]) if lum(top[y, 2:90, :3]).mean() > lum(top[y, 100:160, :3]).mean() + 14]
    for y in k: top[y, 84:167, :3] = top[y, 2:85, :3]                # the sheet lights the front edge only half way
    top[-9:, 66:103, :3] = top[-9:, 26:63, :3]                       # and the old sun's upper edge goes
    sun = sun_()
    o, card = gate(top, sun); S.add('gate', few(o, 18), **card)
    for n, w in dict(wall_1=(1, 30, 24, 21), wall_2=(2, 30, 24, 22), wall_3=(3, 30, 24, 23), wall_left=(2, 30, 24, 24, True), wall_right=(2, 30, 24, 25, False, True), wall_up=(3, 30, 24, 26, False, True, 2), low_1=(1, 14, 18, 31), low_2=(2, 14, 18, 32), low_3=(3, 14, 18, 33), low_left=(1, 14, 18, 34, True), low_right=(1, 14, 18, 35, False, True)).items(): o, card = wall(*w); S.P[n] = (o, dict(card, foot=list(card['foot']), ax=float(card['ax']), ay=float(card['ay'])))
    o, card = pillar(); S.add('pillar', o, **card); o, card = ribs(); S.add('ribs', o, **card); o, card = fallen(); S.add('column_fallen', o, **card)
    for i, (kind, seed, w, h, ears) in enumerate(((0, 1, 52, 38, 0), (0, 2, 46, 43, 0), (0, 3, 50, 38, 1), (0, 4, 56, 36, 0), (0, 7, 44, 46, 0), (0, 9, 54, 41, 2))):
        for j, sw in enumerate((-3., 0, 3.5)): o, card = tuft(kind, seed, w, h, sw, ears); S.add('tall_%d_%d' % (i, j), o, sway=j, foot=(1, 1), hides=True, **card)
    S.save(os.path.join(HERE, 'pieces', 'desert-pieces'))
    if len(sys.argv) > 3:
        from PIL import ImageDraw; import json; k = 3; W = 620; x = y = 6; mh = 0; pos = []
        for n, (o, c) in S.P.items():
            h, w = o.shape[:2]; w2 = max(w, len(n) * 2 + 2)
            if x + w2 > W: x = 6; y += mh + 12; mh = 0
            pos.append((n, o, x, y)); x += w2 + 8; mh = max(mh, h)
        c = np.zeros((y + mh + 14, W, 3), np.uint8) + np.array((240, 200, 130), np.uint8)
        for n, o, x, y in pos: q = c[y:y + o.shape[0], x:x + o.shape[1]]; m = o[..., 3] > 0; q[m] = o[m][:, :3]
        i = Image.fromarray(np.repeat(np.repeat(c, k, 0), k, 1)); d = ImageDraw.Draw(i); [d.text((x * k, (y + o.shape[0]) * k + 4), n, fill=(70, 40, 30)) for n, o, x, y in pos]; i.save(sys.argv[3]); print(i.size)
