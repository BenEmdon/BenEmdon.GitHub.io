"""The forest temple's clearing, where The Tangle waits. Three versions: A in pale mist, B under the moon, C by one lantern.
1280 x 760, the ground's far edge at 460, feet at 570. A tall phone sees columns 347 to 933, rows 35 to 669."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stagekit as K, things as T
from stagekit import *
from things import *
W, H, FEET = 1280, 760, 570
def ell(cx, cy, rx, ry, wob=0, seed=0):
    Y, X = np.mgrid[:H, :W]; d = np.hypot((X - cx) / rx, (Y - cy) / ry); return d + (noise(H, W, 40, 70, seed) * wob if wob else 0)
def sideleaf(c, x, y, flip, seed, z, k='leaf', n=5, base=0., size=8., line=0, sc=1.):
    """A bough of leaves coming in from one side."""
    r = R(seed)
    for i in range(n): u = i / max(1, n - 1); crown(c, x + flip * (1 - u) * 150 * sc, y - (1 - u) * 34 * sc + r.uniform(-8, 8), (78 - 30 * u) * sc, (44 - 14 * u) * sc, seed * 3 + i, z, k, size, 4, base, line)
def stair(d, at, val, w=.05):
    """Whole steps of light, each edge just wide enough for a few dots of dither."""
    o = np.full(d.shape, float(val[0]))
    for a, p, q in zip(at, val, val[1:]): t = np.clip((d - a) / w + .5, 0, 1); o += (q - p) * t
    return o
def bank(m, x, y, w, h, seed):
    """One drift of mist: round on top, flat below."""
    r = R(seed); Y, X = np.mgrid[:H, :W]; q = np.zeros((H, W), bool); n = max(3, int(w / (h * 1.1)))
    for i in range(n): u = (i + .5) / n * 2 - 1; a = h * (1.1 - .75 * u * u) * r.uniform(.75, 1.1); q |= (((X - x - u * w / 2) / (a * 1.5)) ** 2 + ((Y - y) / a) ** 2 < 1) & (Y <= y + 1)
    q |= (np.abs(X - x) < w / 2) & (Y > y - h * .35) & (Y <= y + 1); return q
def A(seed=1):
    """Pale mist. The light is the sky itself, up to the left; the wood stands behind in thinner and thinner shapes."""
    K.sun(-.5, -.62, .6); c = Canvas(W, H); c.begin(1.); Y = np.arange(H)[:, None]; glow = ell(610, 400, 420, 330, .05, 4); c.lay(np.ones((H, W), bool), 0, 0, 'mist', np.select([glow < .62, glow < .88, glow < 1.14], [4., 3., 2.], 1.)); c.z[:] = 1
    r = R(3)
    for i, x in enumerate((60, 180, 300, 398, 470, 566, 655, 742, 838, 905, 1010, 1120, 1230)): ghost(c, x + r.uniform(-8, 8), 470, r.uniform(15, 24), i + 20, .90, lean=r.uniform(-14, 14))
    # the temple's front, far off, with the sign on its gable; closed, no opening
    c.begin(.80); x0 = 610
    for i, (w, h, y) in enumerate(((150, 74, 392), (190, 16, 376), (120, 34, 342), (150, 12, 330), (76, 30, 300), (98, 10, 290))): c.lay(np.ones((h + 80 * (i == 0), w), bool), x0 - w // 2, y, 'stone', np.where(np.arange(h + 80 * (i == 0))[:, None] < 3, 4.2, 3.0) - np.where(np.arange(w)[None] > w * .72, .9, 0))
    for x in (-60, -30, 24, 54): c.lay(np.ones((86, 9), bool), x0 + x, 394, 'stone', np.where(np.arange(9)[None] < 3, 4., 2.))
    sign(c, x0, 424, 17, 'stone', 1.4, 3.8); sign(c, x0, 316, 9, 'stone', 1.4, 3.8); c.end(None, rim=False)
    for i, (x, w, l) in enumerate(((120, 40, 10), (262, 34, -10), (442, 36, 16), (716, 32, -12), (870, 40, 8), (1000, 36, -8), (1160, 44, 10))): ghost(c, x, 478, w, i + 50, .70, lean=l)
    for i, (x, y, a, b) in enumerate(((300, 20, 130, 60), (470, 0, 110, 52), (640, -14, 120, 50), (800, 4, 120, 56), (980, 20, 130, 60))): crown(c, x, y, a, b, 70 + i, .62, 'leaf2', 9., 5, 0, None)
    # middle ground: an arch that fell, a column, bushes with something in them
    c.cut('ground'); ground(c, 462, 5, 'grass', base=3., z0=.60, slabs=('slab', lambda m, y, r: abs(m + 10) < 130 + 40 * np.sin(y * .06) and r.random() < .93 or (abs(m) < 330 and r.random() < .16), 14, -.95)); c.cut('middle')
    for i, (x, w, h) in enumerate(((330, 120, 42), (468, 90, 30), (548, 70, 22), (690, 80, 24), (770, 96, 30), (880, 110, 36), (985, 120, 46))): bush(c, x, 474 + i % 2 * 3, w, h, 90 + i, .56, 'leaf2', 6., .1, line=None)
    halfarch(c, 516, 492, 34, 98, 6, z=.42, side=-1, course=13, far=.62); fallen(c, 582, 496, 24, 12, z=.40, n=2, sgn=True)
    # the near wood on both sides
    tree(c, 350, 520, 74, 11, -26, .26, reach=.75); tree(c, 940, 512, 84, 12, 22, .28, reach=1.2); tree(c, 180, 560, 96, 13, -20, .2); tree(c, 1120, 556, 100, 14, 26, .2)
    bush(c, 356, 552, 84, 44, 31, .2, 'leaf', 6.5, -.2, pairs=((14, 27, 6, 12, 'amber', 0),)); bush(c, 926, 542, 90, 50, 32, .2, 'leaf', 6.5, -.2, pairs=((-10, 31, 5, 10, 'sky', 0),)); fern(c, 404, 514, 26, 35, .27); tuft(c, 668, 512, 15, 36, .3); tuft(c, 688, 516, 11, 37, .3); shroom(c, 436, 548, 4, 5, z=.18)
    sideleaf(c, 372, 118, -1, 41, .22, n=5, sc=.9); sideleaf(c, 914, 96, 1, 42, .22, n=5, sc=.95); sideleaf(c, 560, 28, -1, 43, .34, n=4, base=-.2, sc=.8); sideleaf(c, 760, 22, 1, 44, .34, n=4, base=-.2, sc=.8); vines(c, 402, 128, 74, 45, .2, 'leaf', 3); vines(c, 868, 112, 60, 46, .2, 'leaf', 3)
    # what frames it in front
    edges(c); c.cut('front'); front(c)
    z = c.z + (noise(H, W, 9, 90, 77) * .035 if True else 0) * (c.r == c.ramp('grass')); m = np.interp(z, [0, .24, .3, .42, .56, .62, .70, .80, .90, 1], [0, 0, .125, .25, .50, .50, .66, .76, .84, 1.]); m = np.where(c.z >= 1, 0, m)
    d = np.zeros((H, W)); 
    for x, y, w, h, z, s in ((420, 446, 260, 20, .45, 1), (720, 452, 300, 22, .45, 2), (900, 420, 220, 18, .6, 3), (590, 404, 300, 16, .65, 4), (330, 380, 200, 18, .6, 5), (760, 330, 240, 14, .72, 6), (480, 300, 220, 14, .72, 7), (640, 484, 260, 9, .36, 8)): q = bank(m, x, y, w, h, s) & (c.z > z); d[q] = np.maximum(d[q], .22)
    m = np.where(c.z < 1, np.clip(m + d * (m < .95), 0, .95), 0); L = stair(ell(620, 556, 400, 112, .10, 9), [.62, 1.2], [1, 0, -1]); L = np.where(c.z > .4, 0, L); L = np.where((c.z >= .2) & (c.z < .3) & (np.arange(H)[:, None] < 300), -.6, L); L = np.where(c.z <= .06, -1., L)
    return c, dict(light=L, mist=m, mistcol=(196, 214, 196), levels=8, soft=.10), dict(sun=(-1, -1), rim=(255, 252, 224), tint=(1, 1, 1), add=(0, 0, 0))
def B(seed=1):
    """Moonlight. The moon stands low behind the clearing, between the two sides, so every shape carries a cold bright edge toward the middle."""
    mx, my = 612, 196; K.sun(.45, -.62, .5); c = Canvas(W, H); c.begin(1.); d = ell(mx, my, 1, 1); g = ell(mx, my, 330, 300, .02, 4); c.lay(np.ones((H, W), bool), 0, 0, 'sky', np.select([g < .36, g < .62, g < 1.0], [3.4, 3., 2.], 1.)); c.z[:] = 1; r = R(8)
    Y, X = np.mgrid[:H, :W]; dm = np.hypot(X - mx, Y - my); col = {k: rgb(v) for k, v in dict(a='f4f2d8', b='dfe4cc', c='c2d0c4', h='fffdf0').items()}; mo = dm < 63; c.hot[mo] = [*col['a'], 255]; c.hot[mo & (np.hypot(X - mx + 14, Y - my + 14) > 62)] = [*col['b'], 255]; c.hot[mo & (np.hypot(X - mx + 24, Y - my + 26) > 74)] = [*col['c'], 255]
    for x, y, q in ((-18, -16, 13), (20, 8, 10), (-6, 24, 8), (26, -26, 6), (-34, 10, 6), (2, -40, 5)): e = np.hypot(X - mx - x, (Y - my - y) * 1.1); c.hot[(e < q) & mo] = [*col['b'], 255]; c.hot[(e < q) & (np.hypot(X - mx - x - 2, (Y - my - y - 2) * 1.1) > q) & mo] = [*col['c'], 255]
    for x, y in ((430, 80), (478, 150), (770, 96), (722, 60), (816, 180), (520, 62), (450, 236), (690, 300), (548, 300), (742, 232)): c.hot[y, x] = [226, 236, 226, 255]; (x % 4 == 0) and c.hot.__setitem__((slice(y - 1, y + 2), x), [170, 200, 206, 255]); 
    for x, y, w, h, s in ((500, 262, 150, 13, 1), (742, 236, 130, 12, 2), (470, 118, 110, 10, 6)): q = bank(None, x, y, w, h, s); c.begin(.97); c.own[:] = False; c.lay(q, 0, 0, 'sky', np.where(q & ~np.roll(q, 2, 0), 5., 4.)); c.hot[q] = 0; c.z[q] = .97
    # the wood in two flat depths, open in the middle
    for i, (x, w) in enumerate(((330, 26), (392, 20), (440, 24), (474, 14), (752, 15), (790, 22), (842, 20), (900, 28), (200, 30), (1040, 30), (1150, 26), (90, 24))): ghost(c, x, 470, w, i + 20, .86, lean=(x - mx) * .05, base=-.6)
    for i, (x, y, a, b) in enumerate(((330, 96, 130, 84), (460, 34, 84, 42), (900, 96, 130, 84), (776, 30, 90, 44), (130, 80, 150, 90), (1110, 80, 150, 90))): crown(c, x, y, a, b, 70 + i, .70, 'leaf2', 9., 6, -1., None)
    for i, (x, w, h) in enumerate(((350, 130, 66), (440, 110, 54), (520, 90, 40), (590, 80, 32), (668, 86, 36), (742, 100, 48), (828, 120, 60), (930, 130, 70), (220, 150, 80), (1060, 150, 80))): bush(c, x, 474, w, h, 90 + i, .66, 'leaf2', 6., -.5, line=None, pairs=[(), (), (), ((-26, 16, 4, 9, 'amber', 0),), (), (), (), (), (), ()][i])
    c.cut('ground'); ground(c, 464, 5, 'grass', base=3., z0=.60, slabs=('slab', lambda m, y, r: ((m - 0) / 330) ** 2 + ((y - 552) / 74) ** 2 < 1.0 and r.random() < .95 or r.random() < .05, 14)); c.cut('middle')
    # the ring of standing stones, each with the sign
    for i, (x, w, h, sg) in enumerate(((452, 40, 92, 1), (520, 34, 74, 1), (604, 46, 118, 1), (690, 34, 70, 1), (902, 40, 96, 0))): K.sun(.45 if x < 640 else -.45, -.62, .5); stand(c, x, 492 - abs(x - 604) * .02 + (6 if i in (0, 4) else 0), w, h, 80 + i, .45, sg)
    K.sun(.45, -.62, .5); fallen(c, 560, 500, 20, 12, z=.40, n=1)
    tree(c, 344, 524, 78, 11, -26, .26, k='bark2', reach=.75);  tree(c, 180, 560, 96, 13, -20, .2, k='bark2'); tree(c, 1120, 556, 100, 14, 26, .2, k='bark2'); K.sun(-.45, -.62, .5); tree(c, 944, 516, 86, 12, 24, .28, k='bark2', reach=1.2); K.sun(.45, -.62, .5)
    bush(c, 356, 552, 84, 44, 31, .2, 'leaf2', 6.5, .1, pairs=((14, 27, 6, 12, 'amber', 0),)); K.sun(-.45, -.62, .5); bush(c, 926, 544, 92, 50, 32, .2, 'leaf2', 6.5, .1, pairs=((-12, 32, 5, 10, 'sky', 0),)); K.sun(.45, -.62, .5); tuft(c, 640, 512, 15, 36, .3); tuft(c, 440, 520, 13, 37, .3); shroom(c, 440, 546, 4, 5, z=.18)
    K.sun(.45, .3, .6); sideleaf(c, 380, 96, -1, 41, .22, 'leaf2', n=5, sc=1.); K.sun(-.45, .3, .6); sideleaf(c, 900, 84, 1, 42, .22, 'leaf2', n=5, sc=1.); K.sun(.45, -.62, .5); vines(c, 412, 108, 74, 45, .2, 'leaf2', 3); vines(c, 858, 100, 60, 46, .2, 'leaf2', 3); edges(c, 'bark2', 'leaf2'); c.cut('front'); front(c, 'leaf2')
    L = stair(ell(616, 592, 360, 62, .08, 9), [.46, .80, 1.05], [1, 0, -1, -2]); L = np.where((c.z > .42) & (c.z < .5), -1, L); L = np.where((c.z > .5) & (c.z < .72), -1, L); L = np.where(c.z >= .72, 0, L); L = np.where((c.z >= .2) & (c.z < .3), -1, L); L = np.where(c.z <= .06, -2., L); m = np.where(c.z < .95, np.interp(c.z, [0, .5, .66, .70, .86, .9], [0, 0, .125, .125, .5, .5]), 0)
    return c, dict(light=L, mist=m, mistcol=(92, 132, 160), levels=8, soft=.10, tint=(.62, .80, .98), add=(0, 6, 24), rimby=2., rimto=(c.z < .5) & (c.z > .1) & (c.r != c.ramp('grass')), rimcol=(168, 206, 220), hardrim=(c.z < .5) & (c.z > .19) & np.isin(c.r, [c.ramp(q) for q in ('stone', 'bark2', 'moss')])), dict(sun=(1, -1), rim=(214, 236, 240), tint=(1., 1.05, 1.08), add=(8, 13, 18), k=.85)
def stand(c, x, foot, w, h, seed, z, sg=True, k='stone'):
    """A standing stone, uneven, broad at the foot, the sign cut into its face."""
    r = R(seed); c.begin(z); P = [(x - w * .55, foot), (x - w * .5, foot - h * .5), (x - w * .42, foot - h * .86), (x - w * .16, foot - h * r.uniform(.98, 1.03)), (x + w * .22, foot - h * r.uniform(.93, 1.)), (x + w * .42, foot - h * .8), (x + w * .48, foot - h * .4), (x + w * .56, foot)]; s = 1 if K.SUN[0] > 0 else -1; c.shape(P, k, 2.); q = np.array(P); cc = q.mean(0); c.shape([(a - s * 3 if (a - x) * s < 0 else a, b) for a, b in (cc + (q - cc) * np.array([.80, .95]) + np.array([s * w * .07, 0]))], k, 3.); c.shape([(x + s * w * a, foot - h * b) for a, b in ((.44, .02), (.40, .4), (.34, .8), (.24, .88), (.22, .4), (.30, .02))], k, 4.)
    for i in range(2): a, b = x + r.uniform(-.3, .2) * w, foot - h * r.uniform(.15, .4); c.tube(smooth([(a, b), (a + 4, b + 5), (a + 3, b + 11)]), 1.4, 1.1, k, -1.6, line=None)
    mossy(c, (x - w, foot - h * 1.1, x + w, foot + 2), seed + 3, .08, cy=8, cx=10); sg and sign(c, x - 3 * s, foot - h * .62, w * .34, k); c.end(0)
def C(seed=1):
    """One lantern in the ruin. It hangs between the two sides, before the carved wall; the light goes out from it in rings."""
    lx, ly = 622, 292; c = Canvas(W, H); K.sun(.2, -.6, .7); c.begin(1.); Y, X = np.mgrid[:H, :W]; c.lay(np.ones((H, W), bool), 0, 0, 'sky', np.where(ell(620, 60, 520, 190, .2, 4) < 1, 2., 1.)); c.z[:] = 1
    for x, y in ((520, 120), (566, 70), (664, 98), (706, 140), (610, 158), (742, 84), (486, 88)): c.hot[y, x] = [214, 214, 190, 255]
    for i, (x, w) in enumerate(((430, 24), (556, 18), (690, 20), (792, 26), (1010, 30), (250, 30))): ghost(c, x, 300, w, i + 20, .86, lean=(i % 3 - 1) * 9, base=-.7)
    for i, (x, y, a, b) in enumerate(((360, 120, 150, 84), (520, 214, 100, 44), (690, 220, 110, 44), (870, 130, 150, 90), (1080, 160, 150, 90), (170, 160, 150, 90))): crown(c, x, y, a, b, 70 + i, .75, 'leaf2', 8., 6, -.7, None)
    # past what a phone shows, for a computer: the same wall goes on, lower and more broken, and the wood stands close behind it
    for i, (x, w) in enumerate(((60, 30), (150, 22), (1130, 24), (1210, 30))): ghost(c, x, 300, w, i + 40, .86, lean=(i % 3 - 1) * 9, base=-.7)
    for i, (x, y, a, b) in enumerate(((40, 170, 130, 96), (150, 262, 96, 44), (1130, 256, 100, 46), (1240, 170, 130, 96))): crown(c, x, y, a, b, 170 + i, .75, 'leaf2', 8., 6, -.7, None)
    for x, w, sd, t in ((-24, 232, 25, lambda u: .52 + .20 * u + .06 * np.sin(u * 14)), (1092, 212, 26, lambda u: .70 - .24 * u + .06 * np.sin(u * 12))): c.begin(.55); hh = np.array([t(q / w) for q in np.arange(w)]) * 262; c.lay(np.arange(262)[::-1, None] < hh[None] - 9, x, 214, 'stone2', 1.); stones(c, x, 214, w, 262, sd, 'stone2', .55, course=18, top=t, lay=2.1, close=False); mossy(c, (x, 214, x + w, 476), sd, -.22, 'moss', cy=15, cx=30, base=-.2); c.end(0)
    # the carved wall
    top = lambda u: .86 - .10 * np.sin(u * 9) - (.22 if .42 < u < .56 else 0) - (.10 if u > .8 else 0) + (.12 if u < .3 else 0)
    c.begin(.55); wx, wy, ww, wh = 200, 214, 900, 262
    prof = lambda u: top(u); xs = np.arange(ww); hh = np.array([prof(q / ww) for q in xs]) * wh; mk = (np.arange(wh)[::-1, None] < hh[None] - 9); c.lay(mk, wx, wy, 'stone2', 1.); stones(c, wx, wy, ww, wh, 5, 'stone2', .55, course=18, top=top, lay=2.1, close=False)
    panel = (470, 296, 128, 128); px, py, pw, ph = panel; c.block(px - 9, py - 9, pw + 18, ph + 18, 'stone2', 2.4); c.block(px - 5, py - 5, pw + 10, ph + 10, 'stone2', 3.6); c.block(px, py, pw, ph, 'stone2', 3.)
    for i in range(24): x = wx + i * 38; (px - 30 < x < px + pw + 6) or c.block(x, 408, 36, 12, 'stone2', 3.4, None)
    mossy(c, (wx, wy, wx + ww, wy + wh), 6, -.22, 'moss', cy=15, cx=30, base=-.2); c.block(px + 5, py + 14, pw - 10, ph - 28, 'stone2', 3.); sign(c, px + pw / 2, py + ph / 2, 52, 'stone2', 1.3, 4.8); c.end(0)
    c.cut('ground'); ground(c, 470, 5, 'dirt', base=3., z0=.5, slabs=('slab', lambda m, y, r: abs(m) < 520 and r.random() < .93 - .5 * max(0, abs(m) - 330) / 200, 14)); c.cut('middle')
    K.sun(.55, -.5, .6); column(c, 414, 500, 31, 214, 31, 'stone2', .40, moss=.05); fallen(c, 470, 500, 22, 12, 'stone2', z=.36, n=1); K.sun(-.55, -.5, .6); column(c, 700, 496, 29, 128, 33, 'stone2', .42, moss=.05); column(c, 890, 500, 31, 236, 34, 'stone2', .40, moss=.05, broken=False, cap=True)
    for x, w, h, i in ((352, 90, 40, 1), (550, 60, 18, 2), (760, 70, 24, 3), (944, 90, 46, 4)): bush(c, x, 492, w, h, 95 + i, .34, 'leaf', 6., 0)
    # an old tree has climbed over the wall; its roots come down the stones
    K.sun(-.5, -.45, .6); tree(c, 960, 506, 92, 12, 10, .30, reach=1.1, branches=((330, -190, -62, 30), (396, -330, -34, 34)))
    for P, w in (([(930, 250), (880, 262), (846, 300), (838, 360), (846, 420), (832, 478)], 12), ([(846, 300), (816, 330), (806, 380), (786, 440), (780, 480)], 8), ([(930, 330), (900, 360), (872, 420), (868, 480)], 9)): c.begin(.33); c.tube(smooth(P), w, w * .45, 'bark', -.1, int(w), bark=.8); c.end(0)
    K.sun(.5, -.45, .6); tree(c, 338, 520, 74, 11, -20, .26, reach=.75); bush(c, 356, 552, 84, 44, 31, .2, 'leaf', 6.5, 0, pairs=((14, 27, 6, 12, 'jade', 0),)); K.sun(-.5, -.45, .6); bush(c, 926, 546, 90, 48, 32, .2, 'leaf', 6.5, 0, pairs=((-14, 31, 5, 10, 'pale', 0),)); tuft(c, 652, 512, 14, 36, .3); shroom(c, 440, 546, 5, 5, z=.18)
    K.sun(0, .5, .7); sideleaf(c, 384, 92, -1, 41, .22, n=5, sc=1.05); sideleaf(c, 890, 74, 1, 42, .22, n=6, sc=1.1); crown(c, 640, 44, 96, 34, 48, .24, size=8.); vines(c, 408, 108, 80, 45, .2, 'leaf', 3); vines(c, 800, 96, 70, 46, .2, 'leaf', 3); edges(c); c.cut('lamp'); lantern(c, lx, ly, 1.5, z=.15, rope=236); c.cut('front'); front(c)
    d = np.hypot((X - lx), (Y - ly) * 1.0); fl = np.hypot((X - lx) / 1.75, (Y - 592) * 3.2); n = noise(H, W, 60, 60, 3) * 10; gd = c.names.index('dirt'), c.names.index('slab'), c.names.index('moss'); isg = np.isin(c.r, gd) & (Y > 468)
    q = np.where(isg, fl + n * .5, d + n); L = stair(q, [92, 176, 262, 330], [1, 0, -1, -2, -3], 6); q = np.where(~isg & (Y > 400), q + (Y - 400) * 1.1, q); L = np.where(isg, stair(q, [96, 160, 230], [1, 0, -1, -2], 6), stair(q, [92, 160, 240, 330], [1, 0, -1, -2, -3], 6)); wm = stair(q, [110, 190, 280], [1, .67, .33, 0], 6); up = c.z > .7; lf = c.r == c.ramp('leaf2'); L = np.where(up, np.where(lf & (d + n < 135), 1, 0), L); wm = np.where(up, np.where(lf & (d + n < 175), .67, 0), wm); L = np.where(c.z <= .06, -2., L); wm = np.where(c.z <= .06, 0, wm); L = np.where((c.z > .14) & (c.z < .16), 0, L)
    return c, dict(light=L, warm=wm, soft=.10, tint=(.86, .84, .92), add=(4, 4, 14), warmk=(1.24, 1.08, .74), rimby=.6, rimto=(c.z < .45) & (c.z > .1)), dict(sun=None, rim=(255, 226, 150), tint=(1.10, 1.03, .90), add=(6, 4, -2), k=.75)
def edges(c, k='bark', leaf='leaf', foot=590):
    """Right on both edges, where a very wide screen has the picture again, turned round: an old tree and its bushes, so there's no seam to see."""
    was = K.SUN.copy()
    for x, s in ((0, 1), (1279, -1)): K.sun(.5 * s, -.55, .6); tree(c, x, foot, 108, 21 + s, 0, .19, k=k, reach=1.1); bush(c, x + 70 * s, foot + 12, 120, 54, 71 + s, .18, leaf, 7., -.1); bush(c, x, foot + 62, 210, 66, 73 + s, .17, leaf, 7.5, -.2)
    K.sun(*was)
def front(c, k='leaf', ferns=True):
    for x in (0, 1279): bush(c, x, 730, 300, 92, 67, .05, k, 8., -.3)
    bush(c, 352, 706, 150, 74, 61, .05, k, 8., -.3, pairs=((34, 46, 8, 15, 'rose', 0),)); bush(c, 930, 712, 150, 80, 62, .05, k, 8., -.3, pairs=((-38, 50, 7, 14, 'jade', 0),)); fern(c, 446, 690, 50, 63, .04); fern(c, 850, 696, 52, 64, .04); tuft(c, 520, 676, 22, 65, .04); tuft(c, 770, 680, 20, 66, .04)
def shade(o, L, x, w, d=(0, 1), foot=FEET, k=1.):
    """The dark a fighter lays on the ground."""
    Y, X = np.mgrid[:H, :W]; q = ((X - x - d[0] * w * .25) / (w * .56)) ** 2 + ((Y - foot - 1 - d[1] * 2) / (w * .085 + 3)) ** 2; L[q < 1] -= k
def relight(sp, sun, rim, tint, add, k=.62, warm=None):
    """A fighter in this place's light: a thin bright edge on the side the light comes from, the rest as it was drawn."""
    o = sp.copy(); a = o[..., 3] > 0; b = np.clip(o[..., :3] * np.array(tint, float) + np.array(add, float), 0, 255); q = np.pad(a, 2); h, w = a.shape; e = np.zeros_like(a)
    for dx, dy in ((sun[0], 0), (0, sun[1])): 
        if dx or dy: e |= a & ~q[2 + dy:2 + dy + h, 2 + dx:2 + dx + w]
    # the outline itself stays dark; the dot just inside it takes the light
    inn = np.zeros_like(a); 
    for dx, dy in ((-sun[0], 0), (0, -sun[1])):
        s = np.zeros_like(a); ys = slice(max(dy, 0), h + min(dy, 0)); xs = slice(max(dx, 0), w + min(dx, 0)); s[ys, xs] = e[slice(max(-dy, 0), h + min(-dy, 0)), slice(max(-dx, 0), w + min(-dx, 0))]; inn |= s & a & ~e
    lum = (b * [.3, .59, .11]).sum(-1); inn &= lum < 235; b[inn] += (np.array(rim) - b[inn]) * k; o[..., :3] = np.round(np.clip(b, 0, 255)); return o
def sheet(name, key):
    """One standing drawing out of the game's own sheets."""
    import json, glob
    G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'assets', 'img', 'game'); j = json.load(open(f'{G}/{name}.json')); return j, G
def trim(o): a = o[..., 3] > 0; y, x = np.where(a); return o[y.min():y.max() + 1, x.min():x.max() + 1]
SPOT = dict(hero=(92, 0), firefly=(176, 0), cat=(260, 0), tangle=(440, 0))          # dots from the left of a tall phone's view; the view starts at column 347
def cast():
    import tangle; from figures import hero, pal
    return hero(), pal('firefly'), pal('cat'), tangle
if __name__ == '__main__':
    import json
    v = sys.argv[1]; c, f, g = globals()[v](); fig = cast(); spots = [(347 + SPOT[k][0], FEET) for k in ('hero', 'firefly', 'cat', 'tangle')]; L = f['light']
    lamp = g['sun'] is None
    for (x, y), w in zip(spots, (44, 34, 52, 168)): shade(None, L, x, w, (0 if v != 'C' else np.sign(x - 622) * .8, 1), y - (6 if w == 34 else 0))
    o = c.finish(**f); Image.fromarray(o).convert('RGB').save(f'/tmp/bare-{v}.png'); bare = o.copy(); masks = {}
    K.sun(*((-.5, -.62, .6) if v != 'B' else (-.35, -.62, .6) if v == 'B' else 0)); 
    if v == 'C': K.sun(-.55, -.55, .6)
    t, e = fig[3].draw(8); ts = fig[3].eyelight(t.finish(), e)
    for (x, y), sp, n in ((spots[3], ts, 'tangle'), (spots[2], fig[2], 'cat'), (spots[1], fig[1], 'firefly'), (spots[0], fig[0], 'hero')):
        sp = trim(sp); sun = g['sun'] or (1 if x < 622 else -1, -1); 
        if v == 'B': sun = (1 if x < 612 else -1, -1)
        sp = relight(sp, sun, g['rim'], g['tint'], g['add'], g.get('k', .62)); h, w = sp.shape[:2]; X, Y = int(x - w / 2), int(y + 1 - h) - (20 if n == 'firefly' else 0); masks[n] = (X, Y, sp[..., 3] > 0); paste(o, sp, X, Y)
    I = Image.fromarray(o).convert('RGB'); I.save(f'/tmp/full-{v}.png'); I.crop((347, 35, 933, 669)).save(f'/tmp/view-{v}.png')
    # how far apart in lightness (0 to 100) each fighter is from what's right behind
    def Ls(a): q = a[..., :3] / 255.; q = np.where(q > .04045, ((q + .055) / 1.055) ** 2.4, q / 12.92); y = q @ [.2126, .7152, .0722]; return np.where(y > .008856, 116 * np.cbrt(y) - 16, 903.3 * y)
    lo, lb = Ls(o), Ls(bare); al = np.zeros((H, W), bool)
    for X, Y, m in masks.values(): al[Y:Y + m.shape[0], X:X + m.shape[1]] |= m
    for n, (X, Y, m) in masks.items():
        q = np.zeros((H, W), bool); q[Y:Y + m.shape[0], X:X + m.shape[1]] = m; ring = nd.binary_dilation(q, iterations=9) & ~al & (np.arange(H)[:, None] < FEET - 6); edge = q & ~nd.binary_erosion(q, iterations=1); print(v, n, 'fighter %.0f' % np.median(lo[q]), 'its line %.0f' % np.median(lo[edge]), 'behind %.0f' % np.median(lb[ring]), 'step %+.0f' % (np.median(lo[q]) - np.median(lb[ring])), 'spread behind %.0f' % lb[ring].std())
