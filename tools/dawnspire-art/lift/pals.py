"""The twelve who come when they're called: 52 for a fight (turned round, since your side faces right), 53 for the map."""
from foes import *
BB = {'cat': (124, 83, 492, 400), 'hedgehog': (529, 103, 868, 400), 'imp': (940, 64, 1252, 401), 'flame': (1386, 101, 1616, 396), 'snowman': (137, 518, 403, 827), 'cloud': (507, 524, 912, 821), 'squire': (912, 477, 1219, 832), 'gargoyle': (1320, 494, 1721, 832), 'bear': (70, 865, 583, 1292), 'gnome': (650, 991, 899, 1280), 'firefly': (940, 1012, 1244, 1252), 'bat': (1272, 969, 1732, 1265)}
SM = {'cat': (72, 192, 392, 439), 'hedgehog': (464, 200, 720, 448), 'imp': (841, 184, 1072, 440), 'flame': (1255, 224, 1417, 417), 'snowman': (120, 688, 343, 919), 'cloud': (440, 696, 744, 896), 'squire': (840, 656, 1055, 919), 'bear': (1120, 576, 1544, 1032), 'gnome': (144, 1128, 320, 1424), 'gargoyle': (465, 1177, 720, 1391), 'firefly': (880, 1241, 1016, 1336), 'bat': (1176, 1193, 1487, 1383)}
own52 = own(52)
def big(k, size=None):
    f_ = f'/tmp/lift-pal-{k}-{size}.npy'
    try: return np.load(f_)
    except Exception: pass
    o = redot(52, BB[k], own=None if size else own52, size=size, k=48, solo=True); np.save(f_, o); return o
def tiny(k):
    if k not in ('imp', 'bat'): return rimfix(redot(53, SM[k], size=8., k=40, solo=True))
    n = 53; key = (n, 'None'); was = bare_of(n); a = sheet(n); d = np.sqrt(((lab(a) - lab(ground(a))) ** 2).sum(-1)); LL._b[key] = d < 14; o = redot(n, SM[k], size=8., k=40, solo=True); LL._b[key] = was; return o
_tiny = tiny
def tiny(k):
    """The little ones wear what the big ones wear: 53's shapes, 52's colours."""
    o = _tiny(k); r, g, b = (o[..., i].astype(int) for i in range(3)); y, x = np.mgrid[0:o.shape[0], 0:o.shape[1]]; on_ = o[..., 3] > 0
    def ink(m, *c, lo=None, hi=None):
        L = light(o); a, z = (np.percentile(L[m], 3) if lo is None else lo), (np.percentile(L[m], 97) if hi is None else hi); t = np.clip((L - a) / (z - a) * len(c), 0, len(c) - 1).astype(int)
        for i, h in enumerate(c): o[m & (t == i)] = hexc(h)
    if k == 'cat': eyes = on_ & (y > 19) & (y < 25) & (light(o) < 45) & (((x > 14) & (x < 18)) | ((x > 22) & (x < 26))); wing = (x < 10) | (x > 29); wing &= y < 20; ears = on_ & (r > b - 12) & (r - g > 20); keep = o.copy(); ink(on_ & ~wing, '5a3426', '8c5a38', 'c88c50', 'e8b878', 'f6d49c', 'fff0cc'); ink(on_ & wing, '5a3426', 'a08870', 'd8c8b0', 'fbf4e0'); o[eyes] = hexc('2a1c20'); o[ears & (y > 9) & (y < 17) & ((x < 14) | (x > 25)) & (x > 10) & (x < 29)] = hexc('e88c70'); o[ears & (y > 22) & (y < 26) & (x > 17) & (x < 23)] = hexc('fff0cc'); o[23:25, 19:21] = hexc('c8605c')
    if k == 'snowman': m = on_ & (r - b > 40) & (y > 13); ink(m, '1c4c94', '2c78c8', '58a8ec')
    if k == 'gnome': ink(on_ & (r - g > 24) & (y < 15), *MOSS[1:])
    if k == 'imp': ink(on_ & ((x < 22) | (y > 18)) & ~((r > 190) & (g > 120)), '35203e', '5c3a6c', '865a9c', 'ac78c0', 'cc9cd8')
    return o
def clean(o, m, warm=None):
    """What's left of the sheet, or of a glow painted on it: goes, from the outside in."""
    air = o[..., 3] == 0; go = m & ~air; l, n = nd.label(go | air); on_ = np.unique(l[air]); g = np.isin(l, on_) & go; o = o.copy(); o[g] = 0; return trim(tidy(o))
def grey(o, lo=20, hi=33, ch=5): return (light(o) > lo) & (light(o) < hi) & (chroma(o) < ch)
PALS = {}
def pal(f): PALS[f.__name__.replace('_', '-')] = f; return f
def simple(p, reach=6, hop=5):
    """A little one goes for somebody: down, up and at them, and back."""
    k = p.k; p.attack = lambda: [slide(lean(p.low(p.base(.2), 4), k * .6), 2), slide(turn(p.low(p.base(.5), -2), -9, *p.at(p.w * .3, p.h)), -reach, -hop), slide(turn(p.base(.6), -13, *p.at(p.w * .3, p.h)), -reach - 2, -1), slide(p.base(.9), -2)]; return p
@pal
def cat():
    o = big('cat'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; o[(y > 48) & (x > 34) & (x < 42) & (light(o) < 34) & (chroma(o) < 7)] = 0; o = trim(tidy(o)); wing = lambda s: s.poly((26, 34), (28, 6), (50, 6), (50, 22), (42, 34)); tail = lambda s: s.poly((40, 38), (50, 30), (52, 12), (69, 12), (69, 24), (58, 36))
    def parts(s, o, ph): o = bend(o, s.box(58, 10, 12, 14), R(2 * sin(ph)), R(1.5 * cos(ph)), 0, (0, 0), 18); return bend(o, s.poly((36, 4), (50, 4), (50, 16), (38, 16)), 0, R(2 * sin(ph + .3)), 0, (0, 0), 14)
    p = simple(Pup(o, [(8, 16, 6, 6)], (32, 46), parts=parts), 7, 8); b = p.attack; flap = lambda q, d: bend(q, p.poly((34, 2), (50, 2), (50, 18), (36, 18)), -2, d, 0, (0, 0), 16); p.attack = lambda: [flap(f, d) for f, d in zip(b(), (3, -4, 5, 0))]; return p, 24
@pal
def hedgehog():
    o = big('hedgehog'); p = Pup(o, [(13, 36, 5, 6)], (22, 44), parts=lambda s, o, ph: bend(o, s.box(-2, 28, 14, 20), 0, R(.7 * sin(ph)), 0, (0, 0), 14)); c = p.at(32, 28)
    sp = lambda d, x, y: slide(turn(slide(p.o, 0, -12), d, c[0], c[1] - 12), x, y); p.attack = lambda: [p.low(p.o, 5), sp(-80, -4, 2), sp(-200, -7, 6), sp(-330, -2, 5)]; return p, 32
@pal
def imp():
    o = big('imp'); keep = poly(o.shape, (9, 22), (24, 22), (24, 45), (8, 45)) | poly(o.shape, (11, 22), (11, 14), (15, 4), (18, 4), (21, 14), (20, 22)) | poly(o.shape, (24, 39), (23, 30), (28, 19), (32, 11), (46, 10), (60, 22), (60, 64), (18, 64), (18, 42)); glow_ = (light(o) < 41) & (light(o) > 18) & (chroma(o) < 8.5) & (o[..., 0] >= o[..., 2]); o[~keep] = 0; o = clean(o, glow_ | ((o[..., 0] >= o[..., 2]) & (light(o) < 44) & (chroma(o) < 9) & poly(o.shape, (9, 2), (26, 2), (26, 24), (9, 24))))
    fire = lambda s: s.box(-2, -4, 22, 26); H, W = o.shape[:2]
    def parts(s, o, ph): o = wave(o, fire(s) & hot(o), 1.4, 9, -ph * 2, s.T + 18, s.T); return sparks(o, *s.at(9, 4), ph, ('fff4b0', 'ffb040', 'e8602c'), 5, 10, 12, 3)
    p = simple(Pup(o, [], (34, 50), parts=parts), 6, 4); return p, W * .62
@pal
def flame():
    o = big('flame'); parts = lambda s, o, ph: sparks(wave(o, s.box(-2, -4, 60, 34), 2.2, 20, -ph, s.T + 28, s.T), *s.at(24, 8), ph, ('fff0a0', 'ffb040', 'f0602c'), 7, 34, 16, 5); p = simple(Pup(o, [(5, 33, 3, 5, 'f8a838'), (17, 33, 3, 5, 'f8a838')], (30, 46), parts=parts, breath=2), 6, 6); return p, 21
@pal
def snowman():
    o = big('snowman'); head = lambda s: s.poly((-2, -2), (42, -2), (42, 20), (-2, 20)); H, W = o.shape[:2]
    def parts(s, o, ph): o = bend(o, head(s), R(.8 * sin(ph)), 0, 0, (0, 0), 8); return wave(o, s.poly((36, 28), (52, 30), (52, 44), (38, 42)), 1.5, 12, ph, s.L + 38, s.L + 50, up=True)
    p = simple(Pup(o, [(21, 9, 5, 7)], (30, 46), parts=parts), 5, 5); return p, 25
@pal
def cloud():
    o = big('cloud'); o = clean(o, np.zeros(o.shape[:2], bool)); g = np.sqrt(((lab(o[..., :3]) - lab(ground(sheet(52)))) ** 2).sum(-1)) < 9; o[g] = 0; o = trim(tidy(o)); parts = lambda s, o, ph: bend(wave(o, s.poly((56, 12), (78, 12), (78, 36), (60, 34)), 1.6, 20, ph, s.L + 56, s.L + 74, up=True), s.poly((40, 4), (64, 4), (64, 16), (42, 16)), 0, R(2.2 * sin(ph)), 0, (0, 0), 12)
    p = simple(Pup(o, [(15, 19, 6, 6)], (28, 46), parts=parts, floats=5), 8, 3); return p, 38
@pal
def squire():
    o = big('squire'); sw = lambda s: s.poly((-2, 48), (12, 44), (24, 44), (24, 62), (-2, 66))
    def pose(d=0, x=0, y=0, l=0, dx=0, low=0): b = p.o; m = sw(p); w = turn(part(b, m), d, *p.at(22, 52)); return slide(lean(over(p.low(heal(b, m), low), slide(w, x, y + low)), l), dx)
    p = Pup(o, [], (38, 56), parts=lambda s, o, ph: wave(o, s.box(36, -4, 24, 18), 1.4, 12, ph, s.L + 40, s.L + 56, up=True)); p.idle = lambda n=8: [(lambda q: p.parts(p, q, i / 8))(pose(3 * sin(i / 8), low=R(.5 - .5 * cos(i / 8)))) for i in range(8)]
    p.attack = lambda: [pose(70, 4, -4, 5, 2), slide(pose(22, -4, -6, -4, -5), 0, -2), pose(-24, -6, 0, -8, -7), pose(-8, -2, 0, -2, -2)]; return p, 38
@pal
def gargoyle():
    o = big('gargoyle'); wing = lambda s: s.poly((52, 0), (78, 0), (78, 14), (58, 18)); eye = lambda o: hot(o)
    def parts(s, o, ph): o = bend(o, wing(s), 0, R(2.4 * sin(ph)), 0, (0, 0), 20); return mixed(o, eye(o), 'fff0a0', .35 + .35 * sin(ph))
    p = simple(Pup(o, [], (34, 54), parts=parts), 7, 6); b = p.attack; p.attack = lambda: [bend(f, wing(p), 0, d, 0, (0, 0), 20) for f, d in zip(b(), (6, -7, 7, 0))]; return p, 34
def bear_(k):
    """1: young, hardly a leaf on him. 2: as he was drawn. 3: so old there's a wood on his back."""
    if k == 2: return big('bear'), [(13, 30, 5, 5)]
    if k == 1:
        o = big('bear', 9.); y, x = np.mgrid[0:o.shape[0], 0:o.shape[1]]; g = (o[..., 1].astype(int) > o[..., 0] + 4) | ((chroma(o) > 12) & (np.abs((hue(o) - 110)) < 24)); fur = ['5a2c1c', '7c4026', 'a05a32', 'bc7440', 'd08c50']; L = light(o); keep = poly(o.shape, (14, -1), (34, -1), (38, 5), (28, 9), (12, 9)); m = g & ~keep & (o[..., 3] > 0); r = np.clip(((L - 20) / 45 * 5), 0, 4).astype(int)
        for i, c in enumerate(fur): o[m & (r == i)] = hexc(c)
        o[poly(o.shape, (-1, 31), (8, 27), (12, 33), (15, 34), (15, 60), (-1, 60))] = 0; o[(y > 27) & (x < 9)] = 0; on_ = o[..., 3] > 0; H, W = o.shape[:2]; c = Clay(W, H, 3); FUR = ('2c1420', '40202a', '5a2c26', '7c4028', '9c5630'); c.limb([(14, 28, 5), (13, 38, 4.2), (11.5, 43, 3.4)], FUR, z=0); c.limb([(12, 44, 2.6), (8, 44.4, 2.2)], FUR, z=2); g_ = (chroma(o) < 9) & (light(o) > 26) & (y > 23) & (x < 17) & on_; o[g_] = hexc('5a2c26'); o = over(c.done(check=.3), o); o = trim(tidy(o)); return o, [(7, 17, 3, 3)]
    o = big('bear', 4.35); H, W = o.shape[:2]; q = pad(o, 0, 26, 0); c = Clay(W, H + 26, 7)
    c.limb([(66, 48, 3.6), (63, 34, 3), (65, 18, 2.4)], BARK, z=2); c.limb([(63, 34, 2.2), (52, 24, 1.5)], BARK, z=2); c.limb([(64, 30, 2), (76, 22, 1.4)], BARK, z=2); t = c.done(rough=.14); leaf = Clay(W, H + 26, 9)
    for i, (x, y, rx, ry) in enumerate(((50, 21, 9, 6), (78, 19, 9, 6), (64, 9, 13, 8), (54, 13, 8, 6), (74, 12, 8, 6))): leaf.ball(x, y, rx, ry, MOSS, z=i * 3, part=i)
    l = leaf.done(line='1c3a2c', rough=.55, check=.5, inner=9); rng = np.random.default_rng(4); e = edge(l) if False else None; on_ = l[..., 3] > 0; Y, X = np.nonzero(on_)
    for i in rng.choice(len(Y), 46, replace=False):
        yy, xx = Y[i], X[i]; h = hexc(('aecb5c', '76a044', '2c5a34', 'd8dc7c')[i % 4]); l[yy, xx] = h; l[max(0, yy - 1), min(W - 1, xx + 1)] = h
    for x, y in ((56, 9), (70, 6), (78, 15), (50, 19), (64, 15)): l[y:y + 2, x:x + 2] = hexc('f0a0b8'); l[y, x] = hexc('fff0dc')
    t = over(t, l); return trim(over(t, q)), [(16, 38 + 8, 6, 6)]
def bear_pal(k):
    o, eyes = bear_(k); H, W = o.shape[:2]
    if k == 3: eyes = [(16, H - 57, 5, 6)]
    p = Pup(o, eyes, (R(H * .45), R(H * .8)), breath=1 + (k > 1)); f = W * .5; p.attack = lambda: [turn(p.low(p.o, 3), 5, *p.at(W * .8, H)), slide(turn(p.o, 13, *p.at(W * .8, H)), -3, -2), slide(turn(p.low(p.o, 2), -5, *p.at(W * .3, H)), -8), slide(p.o, -2)]; return p, f
PALS['bear'] = lambda: bear_pal(2); PALS['bear-1'] = lambda: bear_pal(1); PALS['bear-3'] = lambda: bear_pal(3)
@pal
def gnome():
    o = big('gnome'); p = simple(Pup(o, [(8, 23, 5, 4, '6c7080'), (18, 23, 6, 4, '6c7080')], (28, 46), parts=lambda s, o, ph: wave(o, s.poly((5, 32), (22, 32), (22, 50), (5, 50)) & (light(o) > 58), 1.1, 22, ph, s.T + 32, s.T + 48)), 5, 3); p.attack = lambda: [turn(p.low(p.o, 2), 7, *p.at(38, 53)), slide(turn(p.o, -14, *p.at(8, 53)), -5, -3), slide(turn(p.low(p.o, 3), -18, *p.at(8, 53)), -6), p.low(p.o, 1)]; return p, 23
@pal
def firefly():
    o = big('firefly'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; L = light(o); d = np.hypot(x - 14, y - 23); dim = (L < 47) & (chroma(o) < 15); skin = poly(o.shape, (20, 2), (40, 2), (44, 30), (42, 41), (32, 41), (24, 34), (20, 26)); o[dim & ~skin] = 0; o[(d > 8.5) & (d < 15) & (x < 20) & ((x + y) % 2 == 0) & (L < 66)] = 0; o[(L < 40) & (chroma(o) < 9) & ~poly(o.shape, (21, 6), (38, 6), (40, 32), (24, 30))] = 0
    o = trim(tidy(o)); H, W = o.shape[:2]; oy = H - 42 if H < 43 else 0; orb = lambda s: s.box(-2, 8, 24, 30); wings = lambda s: s.poly((32, -2), (60, -2), (60, 28), (36, 26)) & (light(s.o) > 60)
    def parts(s, o, ph):
        o = bend(o, s.poly((44, 2), (58, 2), (58, 20), (46, 18)), 0, R(2.6 * sin(ph * 2)), 0, (0, 0), 12); X, Y = s.at(13, 21); yy, xx = np.mgrid[0:o.shape[0], 0:o.shape[1]]; r = np.hypot(xx - X, yy - Y); q = o.copy(); b = (np.tile(BAYER, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]] + .5) / 16; m = (q[..., 3] == 0) & ((1.35 + .25 * sin(ph) - r / 11) > b); q[m] = hexc('e0a83c'); return sparks(q, X, Y, ph, ('fffbd0', 'ffe070', 'd89a30'), 8, 30, 14, 7)
    p = simple(Pup(o, [], (24, 34), parts=parts, floats=6), 9, 2); return p, 30
@pal
def bat():
    o = big('bat'); lw = lambda s: s.poly((-2, -2), (14, -2), (12, 18), (-2, 12)); rw = lambda s: s.poly((66, -2), (88, -2), (88, 18), (68, 16)); flap = lambda q, d: bend(bend(q, lw(p), 0, d, 0, (0, 0), 16), rw(p), 0, d, 0, (0, 0), 26)
    p = Pup(o, [(28, 26, 6, 6)], floats=3); cyc = [-4, 0, 5, 9, 9, 5, 0, -4]; p.idle = lambda n=8: [slide(flap(p.o if i != 5 else shut(p.o, *p.eyes), cyc[i]), 0, -4 + R(cyc[i] * .3)) for i in range(8)]; p.attack = lambda: [slide(flap(p.o, -7), 3, -8), slide(turn(flap(p.o, 6), -12, *p.at(36, 30)), -8, -2), slide(turn(flap(p.o, 11), -16, *p.at(36, 30)), -10, 1), slide(flap(p.o, 0), -3, -3)]
    p.hurt = lambda: [slide(turn(shut(flap(p.o, 8), *p.eyes), 12, *p.at(36, 30)), 4, -3), slide(shut(p.o, *p.eyes), 1, -3)]; return p, 38
def acts_of(p):
    F = []; A = {}
    for n, fr in (('idle', p.idle()), ('attack', p.attack()), ('hurt', p.hurt()), ('fall', p.fall())): A[n] = [len(F), len(fr)]; F += fr
    A['idle'] += [7]; return F, A
def made(k): p, ax = PALS[k](); F, A = acts_of(p); F = [f[:, ::-1] for f in F]; W = F[0].shape[1]; return p, F, A, p.T + p.h - 1, W - 1 - (p.L + R(ax))
def m_pal(k):
    fly_ = {'cat': 0, 'flame': 0, 'cloud': 4, 'firefly': 7, 'bat': 5}.get(k, 0); eyes = {'cat': [(15, 21, 3, 3), (23, 21, 3, 3)], 'hedgehog': [(10, 23, 3, 3), (18, 23, 3, 3)], 'snowman': [(9, 8, 2, 3), (16, 8, 2, 3)], 'cloud': [(12, 16, 2, 3), (22, 16, 2, 3)]}.get(k, []); p = Small(tiny(k), eyes); F, A = p.map(fly_); return p, F, A
if __name__ == '__main__':
    if sys.argv[1:] == ['look']: sheetgrid([(k, big(k)) for k in BB], '/tmp/foes_p1.png', 7, 4); show([tiny(k) for k in SM], '/tmp/foes_p2.png', 5, cols=6)
    elif sys.argv[1:]:
        P = []
        for k in sys.argv[2:] or PALS: p, F, A, ay, ax = made(k); P += [f[14:] for f in (F[0], F[2], F[4], F[6], *F[8:12], F[12], F[15], F[17])]
        show(P, sys.argv[1], 2, cols=11, gap=2)
    else:
        I = {}
        for k in PALS: p, F, A, ay, ax = made(k); I['wee/' + k] = (F, ax, ay, A, None)
        for k in SM: p, F, A = m_pal(k); I['map/' + k] = (F, p.L + p.w // 2, p.T + p.h - 1, A, None)
        sheets('n-pals', I)
