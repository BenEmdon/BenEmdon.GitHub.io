"""The people the artist never drew close up, modelled and painted with potter.py, then finished by hand at dots."""
from potter import *
SK = '3a1018 6c2224 a5443a d6744e f0a26c fccb94 ffe6bc'
def R(s): return s.split()
def head(c, F, w=14, jaw=10, jawy=11, chin=15, chinw=4, cheek=1., brow=2.4, nose=(6, 19, 2.4), bridge=1.6, neck=8, crown=16, fat=0, sock=3.4, ear=1., hollow=0, neckto=(0, 30, -7), skin='skin'):
    """A skull with a face on it. nose = (how far down its tip, how far out, how thick)."""
    A = lambda *a, **k: c.egg(skin, F, *a, **k); A((0, -8, -3), (w + 2.4, crown, 18.5), k=5); A((0, 2, 4.5), (w - .4, 14, 11.4), k=5)
    for s in (-1, 1): A((s * (w * .54), 4.6, 9.4), (5 * cheek, 4 * cheek, 4.6), k=4)
    A((0, jawy, 4.6), (jaw, 7.4, 8.6), k=5); A((0, chin, 11), (chinw, 3, 3.2), k=4)
    if fat: A((0, chin + 1.5, 4), (jaw * .98, 4.4 + fat, 8.4 + fat * .4), k=2.4)
    c.bone(skin, F, (-w * .5, -4, 12.6), (w * .5, -4, 12.6), brow, k=3)
    for s in (-1, 1):
        A((s * 6.4, .4, 17.6), (sock, sock * .8, sock), k=3, sign=-1)
        if hollow: A((s * (w * .62), 9.4, 14.6), (3.4, 5, hollow), k=4, sign=-1)
    c.bone(skin, F, (0, -2.6, 13.4), (0, nose[0] - .6, nose[1] - 1), bridge, nose[2] * .9, k=1.6); A((0, nose[0], nose[1]), (nose[2], nose[2] * .9, nose[2]), k=1.4)
    for s in (-1, 1): A((s * nose[2] * .86, nose[0] + .7, nose[1] - 1.6), (nose[2] * .62, nose[2] * .56, nose[2] * .8), k=1.2)
    if ear:
        for s in (-1, 1):
            E = F.turn((s * (w + 1), 2.4, -1.4), yaw=s * 24, roll=s * 8); c.egg('ear', E, (0, 0, 0), (1.5 * ear, 5.2 * ear, 3.5 * ear), k=1); c.egg('ear', E, (s * 1.5, -.6, .6), (1.3, 3.2 * ear, 1.9 * ear), k=1, sign=-1)
    c.bone(skin, F, (0, 8, -3), neckto, neck, neck + 1.6, k=3); return c
def finish(s, gap=2.2, **k): return s.light(**k).dots().lines(gap).tidy()
def see(*o, k=5, out='/tmp/f.png'):
    import sys; sys.path.insert(0, '/home/claude/work/faces'); from look import row; from PIL import Image
    L = []
    for x in o:
        if isinstance(x, str): L.append(x)
        else: c = Image.new('RGBA', (100, 90), (61, 75, 96, 255)); c.alpha_composite(Image.fromarray(x)); L.append(c)
    row(L, k, out=out)
PLUM = '140816 221026 321a36 462647 5c365a 744a70 8e6486'; GOLD = '4a260c 80480f b87a1c dca838 f4d468 fff0b4'; GREYH = '1e1a1e 38323a 565058 767078 98929a bab4b8 dcd8d8'; RUFF = '4c3c48 7c6a70 a8989a ccbeb4 e8dccc f8f0e0 fffcf2'

SKC = [.13, .25, .36, .46, .585, .87]; from borrow import E, hexc, dots

def scene(c, **inks): s = Scene(c, {k: R(v) for k, v in dict(skin=SK, ear=SK, hand=SK, **inks).items()}); s.cuts.update(skin=SKC, ear=SKC, hand=SKC); s.marks.update({k: .035 for k in inks} | dict(skin=.012)); return s
def hang(s, part, F, rows, w, tone=0., rnd=.08, seed=1, vol=None, **k):
    """Locks given in the head's own space: rows of points, drawn back to front."""
    g = np.random.default_rng(seed); v = F(0, -6, -8) if vol is None else vol; L = []
    for i, q in enumerate(rows): L.append(([F(*p) for p in q], w[i] if isinstance(w, list) else w, tone + (g.random() - .5) * 2 * rnd))
    for q, ww, t in sorted(L, key=lambda a: np.mean([p[2] for p in a[0]])): s.lock(part, [tuple(p) for p in q], ww, tone=t, vol=v, **k)
    return s
def stamp(o, x, y, rows, ink):
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c not in '. s' and 0 <= y + j < H and 0 <= x + i < W: o[y + j, x + i] = hexc(ink[c])
    return o
SH = [('glad', 'smile'), ('sad', 'frown'), ('shock', 'oh'), ('cross', 'flat')]
MOUTHS = dict(a=['.ddddddd.', 'dtttttttd', '.dooooood', '..drrrdd.', '...ddd...'], b=['.........', '.dddddd..', '.dooooood', '..dddddd.', '.........'], smile=['.........', 'd......d.', '.dddddd..', '...mmm...'], frown=['.........', '..ddddd..', '.d.....dd', '..mmmm...'], flat=['.........', '..dddddd.', '.........', '...mmm...'], oh=['...ddd...', '..dooodd.', '..doooodd', '..drrrdd.', '...ddd...'])
def eyelid(st, how):
    """The same eye shut, happy, heavy, or wide open. Skin shows wherever nothing is written, so the lids are the face's own."""
    x, y, r = st; w = max(map(len, r)); f = [i for i in range(w) if any(i < len(q) and q[i] == 'K' for q in r)]; a, b = f[0], f[-1]; n = b - a + 1; top = next(j for j, q in enumerate(r) if 'K' in q); g = lambda *rows: (x + a, y + top, rows)
    if how == 'shut': return g('.' * n, '.' * n, 'K' + '.' * (n - 2) + 'K', '.K' + 'K' * (n - 4) + 'K.', '..' + 'S' * (n - 4) + '..')
    if how == 'glad': return g('.' * n, '..' + 'K' * (n - 4) + '..', '.K' + 'K' * (n - 4) + 'K.', 'KK' + '.' * (n - 4) + 'KK', 'K' + '.' * (n - 2) + 'K')
    if how == 'sad': return (x, y + 1, [''.join('S' if c == 'K' else '.' for c in r[top]).replace('S', 'S')] + [q for j, q in enumerate(r) if j > top])
    if how == 'shock':
        m = n - 1; k = (m - 4) // 2; e = m - 4 - k; W_ = lambda q: 'w' * k + q + 'w' * e                # the lid flies up, the whole iris shows; no ring round it
        return (x + a, y + top - 1, ('..' + 'K' * (m - 2) + '..', '.' + 'K' * m, 'K' + W_('iIIi'), '.' + W_('i*Pi'), '.' + W_('iPPi'), '.' + W_('wIIw'), '..' + 'w' * (m - 2) + '.', '..' + 'S' * (m - 2) + '.'))
    return st
class Person:
    """s: the solids, lit once. late(s, mood): brows, moustache, fringe. after(o, mood): the hand's last dots."""
    def __init__(s, sc, F, eyes, ink, mouth, late=None, after=None, before=None, lips=None): s.s, s.F, s.eyes, s.mouth, s.late, s.after, s.before, s.lips = sc, F, eyes, mouth, late, after, before, lips; s.ink = {'*': 'ffffff', 'o': '4a1018', 't': 'fff4e4', 'r': 'c8545a'} | ink
KEEP = 'Z M V T NX NY NZ'.split()
def play(p, moods=None):
    s = p.s; low = s.freeze(); keep = {k: getattr(s, k).copy() for k in KEEP}; names = list(s.names); F = {}; over = {}
    if p.before: low = p.before(low)
    for m in moods or ['idle', 'talk', 'talk2', 'blink', 'glad', 'sad', 'shock', 'cross']:
        o = low.copy(); how = {'blink': 'shut'}.get(m, m)
        q_ = o.copy(); [stamp(q_, *eyelid(e, how), p.ink) for e in p.eyes]; k = low[..., 3] > 0; o[k] = q_[k]
        x, y = p.mouth[:2]; kind = {'talk': 'a', 'talk2': 'b'}.get(m) or dict(SH).get(m); rows = MOUTHS[kind] if kind else p.mouth[2]
        if len(p.mouth) > 3 and p.mouth[3]: rows = [r[::-1] for r in rows]
        stamp(o, x - 4, y - 2, rows, p.ink); f = m if m in ('glad', 'sad', 'shock', 'cross') else 'idle'
        if p.late:
            if f not in over:
                for k in KEEP: setattr(s, k, keep[k].copy())
                p.late(s, f); s.low = low; e = s.over(np.zeros_like(low)); over[f] = e
            e = over[f]; k = e[..., 3] > 0; o[k] = e[k]
        F[m] = p.after(o, m) if p.after else o
    return F
def nobleman():
    c = Clay(); F = Frame((56, 45, 0), rot(-27, 3, 3)); head(c, F, w=14.8, jaw=12.8, jawy=11, chin=14, chinw=4.4, cheek=1.25, crown=17, fat=2.8, nose=(6, 21, 3.3), bridge=2, neck=11.5, neckto=(0, 24, -6))
    B = Frame((52, 77, -8), rot(-16)); c.egg('coat', B, (0, 15, 0), (31, 24, 18), k=4)
    for s_ in (-1, 1): c.egg('coat', B, (s_ * 27, 10, -2), (12, 11, 11), k=7); c.bone('coat', B, (s_ * 30, 10, -2), (s_ * 36, 34, 2), 10.5, 10, k=6)
    Q = Frame((17, 80.5, 17), rot(24, 0, 10)); c.egg('hand', Q, (0, 2.4, 0), (5, 5.4, 4.4), k=2)                          # the hand that holds the glass
    for i in range(4): c.bone('hand', Q, (-4.4, -2.2 + i * 2.5, 3.4), (3.4, -2.6 + i * 2.5, 5), 1.4, 1.6, k=.12)
    c.bone('hand', Q, (4.4, 1, 2), (1.6, -4.4, 5), 1.7, 1.3, k=.8)
    G = Frame((52.6, 67, -4), rot(-20, 16, 4)); [c.ring('gold', G, (0, y, 0), (14.6 + y * .3, 14.4 + y * .3, 1.7)) for y in (-2.2, .6)]
    s = scene(c, coat=PLUM, gold=GOLD, hair=GREYH, ruff=RUFF, trim=GOLD); s.marks['coat'] = .045
    for q, w_, h_ in (([(74, 76), (77, 82), (76, 92)], 2.6, 2.2), ([(80, 77), (83, 83), (82, 92)], 2, -2), ([(68, 79), (71, 85), (70, 92)], 1.8, -1.8), ([(62, 81), (65, 86), (64, 92)], 2, 1.6), ([(28, 77), (25, 84), (26, 92)], 2.4, 2), ([(22, 79), (19, 86), (19, 92)], 2, -2), ([(33, 80), (31, 86), (32, 92)], 1.6, -1.6)): s.press('coat', q, w_, h_, .5)
    for q in ([(41, 30), (48, 28.4), (57, 29.6)], [(42, 34.4), (49, 33), (55, 34)]): s.press('skin', q, (.5, 1.1, .5), -.4)
    for x in np.linspace(36, 72, 13): s.press('gold', [(x, 60), (x + .6, 74)], .9, -.5)
    s.solid(); g = np.random.default_rng(4)
    for r_, dy, ln, w0, t_, n in ((13, 4.2, 12, 2.6, -.16, 34), (13, 3.4, 9.6, 2.5, .03, 32), (12.4, 2.6, 6.4, 2.2, .12, 30)):       # the ruff: three rows of soft loops fanning out from under the gold
        for a in g.permutation(np.linspace(-1.75, 1.95, n)):
            b = a + g.random() * .07; ln_ = ln + g.random() * 1.6; u = np.array([np.sin(b), 0, np.cos(b)]); side = np.array([np.cos(b), 0, -np.sin(b)]) * (g.random() - .5) * 2.4; p = [G(*(u * r_ + (0, dy, 0))), G(*(u * (r_ + ln_ * .55) + (0, dy - .6 + g.random(), 0))), G(*(u * (r_ + ln_ * .9) + side * .6 + (0, dy + 1.6, 0))), G(*(u * (r_ + ln_) + side + (0, dy + 3.4 + g.random() * 1.4, 0)))]
            s.lock('ruff', [tuple(q) for q in p], (w0 * .4, w0 * .75, w0 * .8, w0 * .4), tone=t_ + .06 + (g.random() - .5) * .12, vol=(52, 60, -20), mix=.4, edge=.4, streak=.03)
    for i in range(8): s.lock('ruff', [(10.4 + i * 2, 86, 20), (9.8 + i * 2.1, 88, 21), (9 + i * 2.3, 91 , 20)], (1, 1.4, 1), tone=(-.05, .1)[i % 2], vol=(16, 80, 0), mix=.3, edge=.4)
    for q in ([(47, 83), (46, 87), (47, 95)], [(39, 82), (33, 86), (31, 95)]): s.lock('trim', q, 1, over=.2, tone=.06)
    rows, w = [], []
    for j in range(13):                                                             # side hair, combed back over the ear and round behind it
        u = j / 12
        for sx in (-1, 1): rows.append([(sx * 14.6, -9 + u * 6, 7 - u * 3), (sx * (18 + u), -11 + u * 9, -3), (sx * (18.6 - u), -8 + u * 13, -13), (sx * (15 - u * 2), -2 + u * 13 + (j % 3), -20)]); w.append((.7, 1.7, 2.1, .4))
    for j in np.arange(0, 4, .6):
        for sx in (-1, 1): rows.append([(sx * 16, 3 + j * 1.6, -6), (sx * 17, 7 + j * 1.8, -11), (sx * 13, 11 + j * 1.6, -17)]); w.append((1, 1.7, .4))
    hang(s, 'hair', F, rows, w, tone=.02, rnd=.15, seed=2, mix=.5, edge=.3)
    q = lambda *p: tuple(F(*p))
    def late(s, mood):
        up = dict(glad=1.4, shock=.6, sad=-1.2).get(mood, 0)
        for sx in (-1, 1):                                                         # the moustache: thick horns, their ends curled up
            for k, (dy, w_) in enumerate(((2.4, 1.0), (1.3, 1.1), (.2, 1.2), (-.8, 1.1), (-1.5, .8))): s.lock('hair', [q(sx * .6, 9 + dy * .5, 19.4), q(sx * 5, 10.8 + dy, 17.8), q(sx * 10, 11.4 + dy * .7 - up * .4, 14), q(sx * 14, 8.8 + dy * .3 - up, 11.6), q(sx * (15.4 - (k == 2) * 2), 5 - (k == 2) * .6 - up, 11.6)], (w_ * .9, w_ * 1.2, w_, w_ * .7, .5), tone=(-.2, -.05, -.12, .06, -.02)[k], vol=F(0, 14, -4), mix=.3, edge=.36, streak=.13)
            a, b = dict(cross=(3.4, -3), sad=(-1.6, 1.4), shock=(-2, -2), glad=(-1, -.6)).get(mood, (.2, -.8 if sx > 0 else .2))
            for k in range(3): s.lock('hair', [q(sx * 2.8, -4.4 + a - k * .4, 17.4), q(sx * 7, -6.6 + (a + b) / 2 - k * .7, 15.6), q(sx * 11.6, -3.6 + b - k * .4, 11.8)], (.7, 1.2, .4), tone=.05 * k - .1, mix=.35)
    def before(o):
        glass(o, 11, 62); return blush(o, F, 'e88a62')
    ink = dict(K='2a1418', w='fff6e4', W='e0c4b0', i='5c3420', I='8c5c34', P='1a0c0e', S='d6744e', d='6c2224', m='c0604c', l='e08868')
    return Person(s, F, [E(39, 44, '.KKKKKK', 'KKKKKKK', 'wiPiwwK', 'wI*iww.', '.SSSSS.'), E(51, 44, '.KKKKKKK.', 'KKKKKKKKK', 'KwwiPPiwK', '.wwI*Piw.', '..SSSSSS.')], ink, (47, 61, ['.........', '..ddddd..', '...mmm...']), late, None, before)
def blush(o, F, c, r=(2.6, 1.6), at=((-8, 6), (8, 6))):
    """Warm cheeks: a small soft patch, on the lit skin only."""
    Y, X = np.mgrid[:H, :W]
    for x, y in at:
        a = F(x, y, 12); m = ((X - a[0]) / r[0]) ** 2 + ((Y - a[1]) / r[1]) ** 2 <= 1; q = (o[..., 0] > 225) & (o[..., 1] > 140); o[..., :3][m & q] = hexc(c)[:3]
    return o
def glass(o, x, y):
    """His wine, held up to the light: thin glass, a shine down the left, the wine dark at the bottom."""
    ink = dict(g='c8d4dc', G='8494a4', h='ffffff', d='4a5868', r='8c1430', R='5a0c24', p='c83048', q='e8788c'); return stamp(o, x, y, ('.dGggggggGd.', 'dhG......GGd', 'dh........Gd', 'dhqqpppppRGd', 'dhprrrrrrRGd', 'dgqprrrrrRGd', 'dGhprrrrRRGd', '.dgqrrrrRGd.', '.dGhprrRRGd.', '..dGgpRRGd..', '...dGggGd...', '.....gG.....', '.....gG.....', '.....hG.....', '.....gG.....'), ink)
def brows(s, F, mat, mood, y=-6, thick=1.1, n=2, out=11.6, z=(17.4, 15.6, 11.8), base=(0, 0, 0), tone=-.05, inn=2.8):
    """Two brows that say the mood: (inner end, middle, outer end) lifted or dropped."""
    a, m, b = dict(cross=(3.2, .4, -2), sad=(-2.4, -.2, 2), shock=(-2.4, -3, -1.6), glad=(-.8, -1.8, -.4)).get(mood, (0, 0, 0)); i, j, k = base
    for sx in (-1, 1):
        for q in range(n): s.lock(mat, [tuple(F(sx * inn, y + 1.4 + a + i - q * .5, z[0])), tuple(F(sx * (inn + out) / 2, y - .4 + m + j - q * .7, z[1])), tuple(F(sx * out, y + 2 + b + k - q * .4, z[2]))], (thick * .7, thick, thick * .35), tone=tone + .09 * q, mix=.35, vol=F(0, -6, -8))
OLD = '241c22 4a3a40 756260 a08c7c c8b69a e2d4b4 f6eed4'; DARKH = '121016 1e1b24 302c36 47434e 625d68 827d84'; PALE = '22303a 3c525e 5e7a86 84a0a8 a8c0c0 ccdcd2 ecf4e6'; CLOAK = '0c121e 182434 26384c 384f66 4c6880 648498 88a4b0'; JERK = '1c1010 34201c 54362a 74503a 946c4c'
def old_lord():
    c = Clay(); F = Frame((52, 45, 0), rot(-31, 6, -4)); head(c, F, w=12.4, jaw=6.6, jawy=10, chin=16.4, chinw=3, cheek=1.05, crown=16, hollow=3.2, nose=(9.4, 31, 1.9), bridge=2.7, neck=6, sock=4, brow=2.6)
    B = Frame((50, 78, -8), rot(-20)); c.egg('cloak', B, (0, 14, -1), (30, 22, 17), k=4)
    for s_ in (-1, 1): c.egg('cloak', B, (s_ * 25, 9, -2), (11, 12, 11), k=7); c.bone('cloak', B, (s_ * 28, 11, -2), (s_ * 34, 34, 2), 10, 11, k=6)
    c.egg('jerk', B, (-2, 14, 5), (13, 20, 13.6), k=3)
    for y, r, th, w_ in ((69, 13.6, 3.6, -12), (73.4, 16.4, 3.8, 10), (77.6, 18, 3.4, -8)): c.ring('scarf', Frame((51, y, -3), rot(-10, 16, w_)), (0, 0, 0), (r, r * .9, th), k=.6)
    s = scene(c, cloak=CLOAK, jerk=JERK, scarf=PALE, hair=DARKH, flag=PALE); s.inks['skin'] = s.inks['ear'] = R(OLD); s.marks.update(cloak=.05, scarf=.04)
    for q, w_, h_ in (([(74, 78), (80, 83), (82, 92)], 2.4, 2.4), ([(80, 77), (86, 83), (89, 92)], 2, -2.2), ([(68, 82), (73, 87), (75, 93)], 2, -2), ([(28, 80), (22, 85), (20, 93)], 2.4, 2.4), ([(33, 82), (29, 87), (28, 93)], 2, -2), ([(21, 79), (15, 85), (13, 92)], 1.8, -1.6)): s.press('cloak', q, w_, h_, .6)
    for y in (67, 69.6, 72.4, 75, 77.4, 80): s.press('scarf', [(34, y - 1), (44, y + 2.4), (56, y + 1.8), (70, y - 3)], .9, -1.1)
    for q in ([(37, 32), (43, 30.6), (51, 32)], [(38, 36), (44, 34.6), (50, 36)], [(39, 39.6), (43, 38.6), (47, 39.6)]): s.press('skin', q, (.4, .9, .4), -.5)
    for q in ([(41, 57), (43.6, 60), (43, 64)], [(47, 50), (50, 53), (54, 53)], [(48, 53), (50.6, 57), (49, 63)]): s.press('skin', q, (.4, .9, .4), -.6)
    s.solid()
    for q, w_, t_ in (([(66, 70, 4), (74, 65, 6), (82, 67, 6), (90, 62, 4), (97, 63, 3)], (3, 3.6, 3, 2.2, .5), .02), ([(66, 73, 5), (74, 69, 8), (82, 71, 8), (89, 67.4, 6), (95, 69, 4)], (3, 3.4, 2.6, 1.8, .4), .1), ([(64, 76, 4), (73, 75, 6), (81, 78, 6), (88, 75, 4), (94, 78, 3)], (3, 3.2, 2.8, 2, .4), -.06), ([(66, 78, 5), (74, 79, 7), (81, 82.6, 7), (87, 81, 5)], (2.6, 2.8, 2, .4), .04)): s.lock('flag', q, w_, tone=t_, vol=(74, 90, -20), mix=.4, edge=.34, streak=.1)
    rows, w = [], []; g = np.random.default_rng(6)                                    # what hair he has is thin and dark, and the wind has it
    for j in range(16):
        u = j / 15; x = 3 + u * 9.4; y = -21 + u * 15; rows.append([(x - 6, y - .6 + u * 2, 10 - u * 5), (x + 3, y - 2.4, 0), (x + 8 + g.random() * 2, y - 1 + g.random() * 3, -12), (x + 14 + g.random() * 7, y - 4 + g.random() * 7, -20 - g.random() * 8)]); w.append((.5, 1.6, 1.9, .3))
    for j in range(8): rows.append([(12.4, -7 + j * 1.6, 1 - j * .5), (15.6, -5 + j * 1.8, -7), (17 + g.random() * 3, -5 + j * 2.2, -16), (20 + g.random() * 6, -7 + j * 2.4, -24)]); w.append((.6, 1.6, 1.7, .3))
    for j in range(5): rows.append([(-9 + j * 2.6, -17 - j * 1, 8), (-5 + j * 2.6, -21.6 - j * .8, 0), (2 + j * 3, -23 + g.random() * 2, -10), (9 + j * 3, -25 + g.random() * 4, -16)]); w.append((.4, 1, 1, .3))
    hang(s, 'hair', F, rows, w, tone=.06, rnd=.14, seed=2, mix=.5, edge=.3)
    def late(s, mood): brows(s, F, 'hair', mood, y=-5.6, thick=.95, out=11, z=(16.6, 15, 10.6), base=(1, -.4, .4), tone=.02)
    ink = dict(K='1c161c', w='f2eedc', W='b8b0a0', i='34506a', I='6c94ac', P='141820', S='a08c7c', d='3c2428', m='94746c', l='b89484')
    return Person(s, F, [E(36, 45, 'KKKKK', 'iPiwK', 'I*iw.', '.SSS.'), E(46, 45, '.KKKKKKK.', 'KKwiPPiwK', '.wwI*Piw.', '..SSSSSS.')], ink, (44, 60, ['........d', '..dddddd.', '..mmmm...']), late)
def body(c, mat, x=50, y=77, yaw=0, wide=1., arm=1., roll=0):
    """Shoulders that hang: the neck runs into them, the arms fall outward and off the bottom."""
    B = Frame((x, y, -8), rot(yaw, 0, roll)); c.egg(mat, B, (0, 15, 0), (30 * wide, 23, 17), k=4)
    for s_ in (-1, 1): c.egg(mat, B, (s_ * 25 * wide, 9.4, -2), (11.6, 11.4, 11), k=7); c.bone(mat, B, (s_ * 28 * wide, 10, -2), (s_ * 34 * wide, 34, 2), 10.4 * arm, 10 * arm, k=6); c.bone(mat, B, (s_ * 5, -4, -4), (s_ * 22 * wide, 5.6, -3), 4.6, 8, k=5)
    return B
def folds(s, mat, seed=0, h=2.2, left=26, right=76, top=78):
    """Cloth pulled down from each shoulder and gathered at the arm: long soft ridges, a sharp valley beside each."""
    g = np.random.default_rng(seed); r = lambda a: (g.random() - .5) * 2 * a
    for x, d in ((left, -1), (right, 1)):
        for dx, ln, wd, hh in ((0, 1, 2.6, 1), (5, .9, 2, -.95), (-6, 1.1, 2.2, .9), (-10, .8, 1.6, -.8), (10, .8, 1.5, .7)):
            a = x + d * dx + r(1); s.press(mat, [(a - d * 3, top + abs(dx) * .28 + r(1)), (a + d * (1.5 + r(1)), top + 6 + r(1)), (a + d * r(2), top + 16)], (wd * .5, wd, wd * .8), hh * h * ln, .55 * d)
    for dx in (-9, 6): x = (left + right) / 2 + dx + r(2); s.press(mat, [(x, 82), (x + r(2), 87), (x + r(2), 94)], 1.6, h * .7 * (1 if dx > 0 else -1), .5)
    return s
def beard(s, F, mat, length=14, wide=12, start=7, seed=1, w=1.7, tone=.02, rnd=.15, sway=0, layers=3, chinz=13, full=1., curl=0., cheek=0):
    """From the cheeks round under the chin: the back rows long and dark, the front ones shorter and light, every end loose."""
    g = np.random.default_rng(seed); rows, ws = [], []
    for L in range(layers):
        n = int(wide * 1.5) - L * 2
        for a in np.linspace(-1.5, 1.5, n):
            a = a + (g.random() - .5) * .12; x, zz = np.sin(a) * wide, np.cos(a) * (chinz - 1) + L * .8; y0 = start - (6 + cheek) * abs(np.sin(a)) ** 3 + L * 1.2 + 5 * np.cos(a) ** 2; ln = length * (.55 + .45 * np.cos(a) ** .8 if abs(a) < 1.5 else .55) * (1 - L * .16) * (.86 + g.random() * .28)
            rows.append([(x, y0, zz), (x * full + sway * .3 + (g.random() - .5), y0 + ln * .5, zz + 1.6), (x * (.80 * full) + sway + (g.random() - .5) * 2 + curl * np.sign(x) * g.random() * 2, y0 + ln, zz + .4)]); ws.append((w * .7, w, w * .85, .35))
    for q, ww, t in zip(rows, ws, [tone + (g.random() - .5) * 2 * rnd for _ in rows]): s.lock(mat, [tuple(F(*p)) for p in q], ww, tone=t, vol=F(0, start + 2, -2), mix=.45, edge=.34, streak=.08)
def tash(s, F, mat, y=9.4, w=11, drop=2.4, thick=1.1, n=4, tone=0, tip=0, z=18.6, up=0, seed=3):
    g = np.random.default_rng(seed)
    for k in range(n):
        dy = (n - 1) / 2 * .9 - k * .9
        for sx in (-1, 1): s.lock(mat, [tuple(F(sx * .5, y + dy * .4, z)), tuple(F(sx * w * .45, y + dy + .8, z - 1.4)), tuple(F(sx * w * (.92 - .08 * k), y + drop + dy * .6 - up, z - 6)), tuple(F(sx * (w + .6 - k * .8), y + drop + tip + dy * .3 - up, z - 8))], (thick * .8, thick * 1.2, thick * .9, .35), tone=tone + (-.12, .03, -.05, .1, 0)[k % 5] + (g.random() - .5) * .05, vol=F(0, y + 4, -4), mix=.3, edge=.36, streak=.12)
def nosework(s, F, nose, near, h=-.8):
    """The wing of the nose and the fold from it to the mouth, on the side nearer to us."""
    d, z, k = nose; q = lambda *p: tuple(F(*p)[:2]); s.press('skin', [q(near * (k * .75), d - k * 1.5, z - 1.6), q(near * (k * 1.62), d - .4, z - 3.4), q(near * k * 1.2, d + k * .9, z - 3)], (.4, .75, .5), h); return s
def points(s, mat, at, w=8, drop=9, z=14, tone=.05, open_=2.6, th=2.2, rise=4):
    """A turned-down collar: two pointed wings folded over from the neck."""
    x, y = at
    for sx in (-1, 1):
        for k in range(5): u = k / 4; s.lock(mat, [(x + sx * (w + 1 - u * 1.2), y - rise + u * 1.4, z - 7 + u), (x + sx * (open_ + w * .5 - u * 2.4), y - .6 + u * 1.6, z - 1 + u), (x + sx * (open_ + 1.4 - u * 1.4 + (1 - u) * 5), y + 2 + u * 1.6 + (1 - u) * drop * .5, z + u)], (th * .7, th, th * .7), tone=tone + u * .06 - .03, vol=(x, y + 14, -12), mix=.6, edge=.05 if k < 4 else .2, streak=.02)
def temples(s, F, mat, rows=((-7, 6), (-4, 8), (-1, 9), (2, 8)), back=1, w=1.6, seed=5, rnd=.14, out=16, loose=2., tone=0):
    """Hair that comes out from under a hat: over the ears and at the back of the neck."""
    g = np.random.default_rng(seed); L, ws = [], []
    for sx in (-1, 1):
        for y, ln in rows:
            for k in range(3): z0 = 6 - k * 5.4 + g.random(); L.append([(sx * (out - .4), y - 3, z0), (sx * (out + 1), y + ln * .45, z0 - 1.4), (sx * (out - .6 + g.random() * loose), y + ln + g.random() * 2, z0 - 2.4 - g.random() * 2)]); ws.append((w * .7, w, .4))
        for k in range(5 * back): L.append([(sx * (15.4 - k * 1.2), -8 + k, -8 - k * 1.8), (sx * (16.6 - k * 1.2), 1 + k * .8, -12 - k * 1.4), (sx * (13.4 + g.random() * loose * .6 - k * 1.3), 8.4 + g.random() * 3, -14 - k)]); ws.append((w * .8, w * 1.2, .4))
    hang(s, mat, F, L, ws, tone=tone, rnd=rnd, seed=seed, mix=.45, edge=.3)
def forelock(s, F, mat, xs, y0=-12, y1=-5, w=1.5, sweep=2, seed=3, tone=0, z=(15, 17.6, 16.4), rnd=.12):
    g = np.random.default_rng(seed); hang(s, mat, F, [[(x - sweep * .5, y0, z[0] - abs(x) * .4), (x + g.random() - .5, (y0 + y1) / 2, z[1] - abs(x) * .42), (x + sweep + g.random() * 1.4, y1 + g.random() * 2.4, z[2] - abs(x) * .46)] for x in xs], (w * .8, w, .35), tone=tone, rnd=rnd, seed=seed, mix=.4, edge=.3)
NAVY = '060a16 0e1830 1a294a 2a3f68 42598a 6078a6 8a9cc0'; RED = '30080e 5c1018 881c24 b03030 cc4c40'; WHITE = '4c4a5c 7c7e90 acb0bc d4d6d8 f0eee6 fffcf4'; GREY = '1c1c26 34363f 52555f 747882 989da4 bcc0c2 e0e2de'; BLACK = '06080e 0e121c 1a2130 2c3648 485670 7488a0'
YEL = '3a1e08 6c420c a06c10 cc961c e8b838 f8d868 fff0a4'; STRAW = '4a2a14 805426 a87832 c4923e e0b45c f4d488 fff0bc'; GREEN = '0e1c18 1a3426 2c5034 447044 629058 88b074 b0cc98'; BROWN = '180e10 2e1a18 4a2c22 684230 865c40 a47c58'; CAPB = '0e1626 1c2a40 2e4460 46627e 648499 86a4b4 aec6cc'; SNOW = '3c4056 646a80 9096a8 b8bcc8 dadcde f2f2ec fffef8'; SCARF = '10220e 1e3c18 356024 508634 72a848 9cc86c'
TAN = '30120e 5a2418 8a3e26 b4623a d48c54 ecb478 fcd8a0'
def harbourmaster():
    c = Clay(); F = Frame((44, 45, 0), rot(24, -3, 2)); head(c, F, w=14.8, jaw=12.4, chin=14.4, chinw=4.8, cheek=1.2, fat=1.8, nose=(6, 20.4, 3.2), bridge=2, neck=9.4, neckto=(4, 30, -6))
    B = body(c, 'coat', 50, 78, 12, 1.0, 1.02); C = F.turn((0, -13, -1), pitch=-7, roll=-3)
    c.drum('band', C, (0, 0, 0), (17.4, 4, 18.6), e=1.4); c.ring('gold', C, (0, 2.8, 0), (17.6, 18.8, .8)); c.ring('gold', C, (0, -3, 0), (17.6, 18.8, .7)); c.egg('cap', C, (0, -9.4, -1.6), (23, 6, 22.4), k=2); c.egg('cap', C, (0, -5, 0), (17.6, 4.6, 18.8), k=3); c.egg('cap', C, (0, -11.4, 8), (14, 6, 12), k=5)
    c.egg('peak', C.turn((0, 3.6, 17), pitch=24), (0, 0, 0), (14, 1.5, 7.6)); c.egg('gold', C, (0, -1, 19), (2.7, 3.2, 1.2)); c.egg('peak', C, (0, -1, 20), (1.1, 1.4, .8))
    c.egg('shirt', B, (0, 12, 10.6), (10, 17, 9), k=3); W0 = Frame((0, 0, 0)); c.egg('tie', W0, (50.4, 74.4, 14.6), (2.6, 2.3, 2), k=1); c.bone('tie', W0, (50.2, 76, 14.6), (49.4, 94, 18), 1.7, 3.8, k=.6)
    s = scene(c, coat=NAVY, cap=NAVY, band=BLACK, peak=BLACK, gold=GOLD, shirt=WHITE, tie=RED, hair=GREY, lapel=NAVY, fringe=GOLD); folds(s, 'coat', 3, 1.8); s.L = (-.42, -.6, .68); s.marks['coat'] = .03
    s.press('cap', [(34, 16), (46, 13), (62, 14)], 2.4, -1.6, .4); nosework(s, F, (6, 20.4, 3.2), -1); s.press('cap', [(38, 9), (50, 7), (60, 8)], 2, 1.2); s.solid()
    for sx, x0 in ((-1, 34), (1, 66)):                                             # wide lapels laid back on the coat
        for k in range(5): s.lock('lapel', [(x0 + sx * (-1 + k * .4), 67 + k * 1.0, 9), (x0 + sx * (1 - k * 1.4), 76 + k, 13), (50 + sx * (6 + k * .5), 92, 16)], (1.4, 3, 2.2), tone=(.02, .06, .1, .14, .2)[k], vol=(50, 90, -20), mix=.5, edge=.12, streak=.03)
    for sx, q in ((-1, [(33, 71), (22, 72.6), (13, 78)]), (1, [(70, 72), (80, 73), (87, 78)])):
        z = 14; s.lock('gold', [(*p, z - i * 3) for i, p in enumerate(q)], (2, 2.8, 3), tone=.02, edge=.25)
        for i in range(10): u = i / 9; a = np.array(q[0]) * (1 - u) ** 2 + 2 * u * (1 - u) * np.array(q[1]) + u * u * np.array(q[2]); 0 if u < .42 else s.lock('fringe', [(a[0], a[1] + 1.6, z + 1), (a[0] + sx * .6, a[1] + 5, z + 1), (a[0] + sx * .8, a[1] + 8.4, z)], (.7, .8, .6), tone=(-.14, .06)[i % 2], edge=.4)
    points(s, 'shirt', (50, 72), 9, 8, 14); temples(s, F, 'hair', ((-4, 7), (-1, 8), (2, 9), (5, 8)), w=1.5, loose=1)
    def late(s, mood): tash(s, F, 'hair', 9.6, 13, 3.4, 1.35, 5, up=dict(glad=1.4, sad=-1).get(mood, 0), z=19); brows(s, F, 'hair', mood, y=-5.4, thick=1.15, n=3)
    ink = dict(K='241820', w='fff6e8', W='dcc8bc', i='1c3c5c', I='4878a0', P='101824', S='d6744e', d='6c2224', m='c0604c', l='e08868')
    return Person(s, F, [E(39, 45, '.KKKKKKK.', 'KKwiPPiwK', '.wwI*Piw.', '..SSSSSS.'), E(54, 44, 'KKKKKK.', 'WiPiWWK', 'WI*iWW.', '.SSSSS.')], ink, (52, 61, ['.........', '..ddddd..', '...mmm...'], 1), late, None, lambda o: blush(o, F, 'e88a62'))
def sweeper():
    c = Clay(); F = Frame((45, 45, 0), rot(25, 4, -5)); N = (6.4, 21, 2.6); head(c, F, w=13.4, jaw=8.8, jawy=11, chin=15.6, chinw=3.8, cheek=1.1, hollow=1.6, nose=N, bridge=1.8, neck=8.4, neckto=(5, 30, -6))
    B = body(c, 'coat', 50, 77.4, 8, .95, 1, 2); C = F.turn((0, -12.4, 0), pitch=-6, roll=-6)
    c.egg('cap', C, (-1, -3.4, -2), (20.4, 8.4, 20.6), k=2); c.egg('cap', C, (-3, -6, -4), (17, 7, 17), k=4); c.egg('cap', C, (-3, -13, -3), (1.7, 1, 1.7), k=.4); c.egg('peak', C.turn((0, 2.4, 15), pitch=20), (0, 0, 0), (12.6, 1.7, 8.4))
    for y, r, th, w_ in ((68.4, 12.4, 3.2, -8), (72.6, 14, 3.4, 7)): c.ring('scarf', Frame((49.6, y, -2), rot(10, 18, w_)), (0, 0, 0), (r, r * .92, th), k=.6)
    s = scene(c, coat=BROWN, cap=CAPB, peak=CAPB, scarf=SCARF, hair=GREY, end=SCARF, lapel=BROWN); s.L = (-.42, -.6, .68); folds(s, 'coat', 5, 2); s.marks.update(coat=.035, scarf=.05); nosework(s, F, N, -1)
    b = C(-3, -13, -3)
    for p_ in ((-21, -1, 2), (-14, 0, 15), (0, 0, 19), (13, 0, 14), (18, -1, 0)): a = C(*p_); m = (a + b) / 2 + (0, -3.4, 0); s.press('cap', [tuple(b[:2]), tuple(m[:2]), tuple(a[:2])], (.5, .9, .7), -1.1)
    for y in (67, 70.6, 74): s.press('scarf', [(35, y), (44, y + 3), (54, y + 2.4), (64, y - 2)], .9, -1.2)
    for q in ([(37, 50), (38.6, 52), (39, 55)], [(41, 53), (45, 53.4), (47, 52)]): s.press('skin', q, (.4, .8, .4), -.5)
    s.solid()
    for q, w_, t_ in (([(56, 73, 12), (61, 78, 16), (61, 85, 17), (64, 93, 17)], (2.6, 3.4, 3.6, 3.8), .04), ([(54, 74, 12), (55, 80, 15), (53, 87, 16), (53, 94, 16)], (2.4, 3, 3.2, 3.4), -.06), ([(52, 72, 13), (56, 75, 17), (60, 73, 14)], (2.8, 3.6, 2.6), .1)): s.lock('end', q, w_, tone=t_, vol=(56, 84, -12), mix=.4, edge=.3, streak=.09)
    temples(s, F, 'hair', ((-8, 7), (-5, 8), (-2, 7)), w=1.4, loose=3, out=14.6); forelock(s, F, 'hair', (-9, -6.6, -4, 3, 6), -11, -7.4, 1.2, -2)
    def late(s, mood): tash(s, F, 'hair', 9.8, 9.6, 4.4, 1.15, 4, up=dict(glad=1.6, sad=-1).get(mood, 0), z=18.8); brows(s, F, 'hair', mood, y=-5.2, thick=1.1, n=2)
    ink = dict(K='241820', w='f8f0e0', W='d8c4b8', i='4a3020', I='84603c', P='180e10', S='d6744e', d='6c2224', m='b05a4a', l='d88468')
    return Person(s, F, [E(39, 45, '.KKKKKKK.', 'KwwiPPiwK', '.wwI*Piw.', '..SSSSSS.'), E(54, 45, 'KKKKKK.', 'WiPiWWK', '.I*iWW.', '.SSSSS.')], ink, (52, 61, ['.........', '..ddddd..', '...mmm...'], 1), late)
def souwester(c, F, mat='hat'):
    C = F.turn((0, -12, -3), pitch=-14, roll=7); c.egg(mat, C, (0, -3, 0), (17.6, 13.4, 18.6), k=2); c.egg('brim', C.turn((0, 2, 0), pitch=-8), (0, 0, 0), (25, 2.4, 25), k=3); c.egg('brim', C.turn((0, 5, -14), pitch=20), (0, 0, 0), (21, 2.2, 15), k=6); return C
def fisher():
    c = Clay(); F = Frame((55, 45, 0), rot(-25, 4, 4)); N = (6.4, 21.4, 3); head(c, F, w=13.8, jaw=10, chin=15, cheek=1.15, nose=N, bridge=1.9, neck=9)
    B = body(c, 'coat', 50, 78, -14, 1, 1.03, -1); C = souwester(c, F)
    s = scene(c, coat=YEL, hat=YEL, brim=YEL, hair=GREY, lapel=YEL, brass=GOLD); s.inks['skin'] = s.inks['ear'] = R(TAN); folds(s, 'coat', 8, 2.4); s.marks.update(coat=.03, brim=.02, hat=.02); nosework(s, F, N, 1)
    b = C(0, -18, 0)
    for p_ in ((-17, -2, 6), (0, -2, 18.6), (17, -2, 4)): a = C(*p_); m = (a + b) / 2 + ((a - b)[0] * .16, -3, 0); s.press('hat', [tuple(b[:2]), tuple(m[:2]), tuple(a[:2])], (.5, .9, .8), -1.2)
    for q in ([(66, 49), (64, 51), (63.6, 54)], [(65.6, 47), (67, 47.6), (69, 50)], [(53, 53), (57, 54), (60, 53)]): s.press('skin', q, (.4, .8, .4), -.6)
    s.press('coat', [(50, 80), (49.6, 86), (50, 95)], .8, -1.4); s.solid()
    for sx in (-1, 1):                                                              # the big soft collar of the oilskin
        for k in range(6): s.lock('lapel', [(51 + sx * (13.6 - k * .6), 70 + k * 1.0, 2 + k), (51 + sx * (14 - k * 1.7), 75.4 + k * 1.3, 11 + k * .5), (50 + sx * (10 - k * 1.7), 81 + k * 1.3, 15)], (2, 3.2, 1.8), tone=.02 + k * .03, vol=(50, 92, -18), mix=.55, edge=.06 if k else .24, streak=.03)
    s.lock('brass', [(46, 86, 16), (46.4, 86.4, 17)], 1.7, tone=.1)
    temples(s, F, 'hair', ((-6, 8), (-3, 9), (0, 8)), w=1.6, loose=3, out=14.8); beard(s, F, 'hair', 16, 13, 8, 7, 1.6, curl=.8)
    def late(s, mood): tash(s, F, 'hair', 9.8, 9.6, 5, 1.3, 5, tone=.08, up=dict(glad=1.4, sad=-.8).get(mood, 0), z=19.4); brows(s, F, 'hair', mood, y=-5, thick=1.25, n=3, tone=.02)
    ink = dict(K='241614', w='fcf0dc', W='dcc0a4', i='1c4458', I='4c84a0', P='101c28', S='b4623a', d='5a1c1c', m='a84c3c', l='d07858')
    return Person(s, F, [E(38, 45, '.KKKKK', 'KiPiwK', '.I*iw.', '.SSSS.'), E(50, 45, '.KKKKKKK.', 'KwwiPPiwK', '.wwI*Piw.', '..SSSSSS.')], ink, (47, 61, ['.........', '..ddddd..', '...mmm...']), late, None, lambda o: blush(o, F, 'd07850', (3, 1.4)))
def strawhat(s_, c, F, band, pitch=-15, roll=-9, r=29):
    C = F.turn((0, -11.6, -2.6), pitch=pitch, roll=roll); c.egg('straw', C, (0, 0, 0), (r, 1.9, r * .93)); c.egg('straw', C, (0, -5, 0), (17, 10.4, 17.4), k=2); c.drum('band', C, (0, -3, 0), (17.6, 2.3, 18), e=.8); return C
def weave(s, C, r=30, seed=2):
    """Plaited straw: rings round the brim and the crown, a few ends come loose at the edge."""
    g = np.random.default_rng(seed); an = np.linspace(0, 2 * np.pi, 40)
    for k in np.arange(20, r - 1, 2.3): q = [C(np.sin(a) * k, -1.6 if np.cos(a) > -.2 else 0, np.cos(a) * k * .93)[:2] for a in an]; s.press('straw', [tuple(p) for p in q], .8, -.55, 0, -.07)
    for y, k in ((-8, 16.4), (-10.6, 14.4), (-13, 11), (-14.6, 6.6)): q = [C(np.sin(a) * k, y, np.cos(a) * k * 1.02)[:2] for a in np.linspace(-1.7, 1.7, 20)]; s.press('straw', [tuple(p) for p in q], .8, -.55, 0, -.07)
    return lambda: [s.lock('straw', [tuple(C(np.sin(a) * (r - 2), 0, np.cos(a) * (r - 2) * .93)), tuple(C(np.sin(a + .03) * (r + 1.2 + g.random() * 2), .6 + g.random(), np.cos(a + .03) * (r + 1) * .93))], (.7, .4), tone=.05) for a in g.random(26) * 6.28]
def farmer():
    c = Clay(); F = Frame((44.4, 45, 0), rot(26, 2, 3)); N = (6, 21.4, 3.5); head(c, F, w=14.4, jaw=11.4, chin=15, cheek=1.3, nose=N, bridge=2, neck=9, neckto=(5, 30, -6))
    B = body(c, 'coat', 50, 77, 12, 1, 1.02, 1); C = strawhat(None, c, F, None); c.egg('bib', B, (-1, 19, 7), (12.4, 15, 12), k=3)
    s = scene(c, coat=GREEN, bib='08120e 10241c 1c382c 2c503e 426a50', straw=STRAW, band='0c1e10 183818 28542a 40743a 649450', hair=SNOW, shirt='6a4a30 947050 bc9870 dcc094 f0dcb4 fcf0d4', strap='08120e 10241c 1c382c 2c503e 426a50', brass=GOLD); s.L = (-.42, -.6, .68); folds(s, 'coat', 4, 2.2); s.marks.update(coat=.035, straw=.04); nosework(s, F, N, -1); ends = weave(s, C)
    for q in ([(37, 49), (39, 51), (39.4, 54)], [(42, 53), (46, 53.6), (48.6, 52.4)]): s.press('skin', q, (.4, .8, .4), -.5)
    s.solid(); ends()
    for q in ([(32, 74, 6), (36, 79, 13), (40, 85, 17), (42, 92, 18)], [(69, 74, 4), (66, 79, 12), (62, 85, 17), (60, 92, 18)]): s.lock('strap', q, 2.6, tone=.04, edge=.16)
    for x in (41.6, 60.6): s.lock('brass', [(x, 84.4, 21), (x + .4, 84.8, 21)], 1.9, tone=.06)
    temples(s, F, 'hair', ((-6, 8), (-3, 10), (0, 9)), w=1.7, loose=4, out=15); forelock(s, F, 'hair', (-10, -7.6, -5, -2, 1.4, 5), -11, -8, 1.3, 1.4, tone=.04); beard(s, F, 'hair', 19, 13.8, 8, 9, 1.75, curl=1.4, tone=.05, sway=.6)
    def late(s, mood): tash(s, F, 'hair', 10, 10.4, 4.4, 1.4, 5, tone=.08, up=dict(glad=1.6, sad=-.8).get(mood, 0), z=19.4); brows(s, F, 'hair', mood, y=-5.4, thick=1.3, n=3, tone=.05)
    ink = dict(K='2a1a18', w='fff8e8', W='e0ccbc', i='2c4c5c', I='5c8ca0', P='141c20', S='d6744e', d='6c2224', m='c0604c', l='e08868')
    return Person(s, F, [E(39, 45, '..KKKKK..', '.KwiPPiK.', 'K.wI*Piw.', '...SSSS..'), E(54, 45, '.KKKK..', 'KiPiWK.', '.I*iW..', '.SSSS..')], ink, (52, 61, ['.........', '..ddddd..', '...mmm...'], 1), late, None, lambda o: blush(o, F, 'ec8a60', (3.4, 2)))
def sheaf(s, mat, A, B, n, w, seed=1, tone=0, rnd=.12, jit=1., over=.8, vol=(50, 44, -12), mix=.55, edge=.2, streak=.07, tips=.35, order=None, lay=True):
    """Hair as it falls: n locks between one line and another, each a little off, the later ones on top."""
    g = np.random.default_rng(seed); A, B = np.array(A, float), np.array(B, float); us = np.linspace(0, 1, n); us = us if order == 'ab' else us[::-1] if order == 'ba' else g.permutation(us)
    for u in us:
        q = A * (1 - u) + B * u; m = len(q); j = (g.random((m, 2)) - .5) * 2 * jit * np.linspace(.15, 1, m)[:, None]; q[:, :2] += j; p = []
        for x, y, z in q:
            a = s.z(x, y) if 0 <= x < W and 0 <= y < H else -999; p.append((x, y, max(z, a + over) if lay and a > -900 else z))
        k = .75 + g.random() * .5; s.lock(mat, p, [w * .7 * k] + [w * k] * (m - 1) + [w * tips * k], tone=tone + (g.random() - .5) * 2 * rnd, vol=vol, mix=mix, edge=edge, streak=streak)
    return s
def lady(c, F, **k): return head(c, F, **(dict(w=13, jaw=7.6, jawy=10, chin=14.6, chinw=2.7, cheek=.95, brow=1.2, nose=(5.8, 17.6, 1.35), bridge=1., neck=5.4, sock=1.5, crown=17, ear=.85) | k))
FAIR = '4a1a22 7c3034 b05a50 dc8c74 f2b490 fcd2ac ffeace'; SILV = '1e1c28 3a3846 5c5a68 7e7c88 a2a0a8 c6c4c6 e8e6e2'; GOWN = '1a0410 340a18 541020 781828 9c2430 bc3c3c d8604c'; FURK = '5a4048 846468 ac8c8c ccb0ac e2ccc4 f2e4da fffaf0'; ROYAL = '080c22 101a3c 1a2c5c 28447e 3c609c 5c82b8 88a8d0'
def crown(c, F, y=-12, r=16.4, pitch=-10, roll=-5, tall=9, x=0, z=-1):
    """A gold band with points all the way round it, the far ones showing behind."""
    C = F.turn((x, y, z), pitch=pitch, roll=roll); c.drum('gold', C, (0, 0, 0), (r, 2.6, r * 1.02), e=.8); c.ring('gold', C, (0, 2.4, 0), (r, r * 1.02, .9), k=.4); c.ring('gold', C, (0, -2.2, 0), (r, r * 1.02, .7), k=.4)
    for i in range(10):
        a = i * np.pi / 5 + .1; u = (np.sin(a), np.cos(a)); h = tall if i % 2 == 0 else tall * .62; c.bone('gold', C, (u[0] * r, -1.4, u[1] * r), (u[0] * (r + 1.4), -h, u[1] * (r + 1.4)), 2.7, .75, k=.6); c.egg('gold', C, (u[0] * (r + 1.5), -h - .8, u[1] * (r + 1.5)), 1.35 if i % 2 == 0 else 1, k=.2)
        if u[1] > .1: c.egg('gem', C, (u[0] * (r + .6), 0, u[1] * (r + .6)), (1.5, 1.7, 1.5) if i % 2 == 0 else (.9, 1, .9))
    c.drum('dark', C, (0, -1.6, 0), (r - .8, 1, r - .8), e=.2); return C
LADY = [.07, .15, .24, .33, .43, .90]
def soft(s): s.cuts.update(skin=LADY, ear=LADY); s.sun = .4; s.marks['skin'] = 0; return s
def cap(c, F, mat='top', up=0, r=(16.4, 17.8, 19), at=(0, -9.6, -4.6)):
    """The mass of the hair on the skull, for the locks to lie on."""
    c.egg(mat, F, at, r); return c
def queen():
    c = Clay(); F = Frame((54, 45, 0), rot(-22, 3, 5)); lady(c, F); cap(c, F, r=(15.8, 16.6, 18.6), at=(0, -9, -5)); crown(c, F, -18.6, 13.4, -13, 0, 8.4)
    B = Frame((50, 78, -8), rot(-12)); c.egg('gown', B, (0, 15, 0), (26, 22, 15), k=4); [(c.egg('gown', B, (s_ * 21, 9.6, -1), (9.6, 10, 9.6), k=6), c.bone('gown', B, (s_ * 23, 10, -2), (s_ * 27, 34, 2), 8.6, 9, k=5), c.bone('gown', B, (s_ * 3, -4, -3), (s_ * 18, 5, -2), 3.4, 6.4, k=5)) for s_ in (-1, 1)]
    N = Frame((52, 69.4, -4), rot(-14, 12, 3)); [c.ring('gown', N, (0, y, 0), (7.6 + y * .5, 7.4 + y * .5, 1.8), k=2) for y in (-1, 1.4, 4)]; c.ring('gold', N, (0, -2.6, 0), (7.4, 7.2, .9)); c.ring('gold', N, (0, 7.4, 0), (14.4, 13.6, .9)); c.egg('gem', N, (0, 8, 14), (1.9, 2.3, 1.2)); c.ring('gold', N.turn((0, 8, 14), pitch=90), (0, 0, 0), (2.6, 3, .7))
    s = scene(c, gown=GOWN, gold=GOLD, gem='3a0614 7c1024 c02838 f07070 ffd0c0', dark='1a1210 2c1c14 3c2818', hair=SILV, top=SILV, trim=GOLD); s.inks['skin'] = s.inks['ear'] = R(FAIR); s.marks.update(gown=.03, gold=.02, top=.09); soft(s); folds(s, 'gown', 6, 2, 30, 72, 80); s.solid()
    s.lock('trim', [(50, 80, 18), (49.6, 86, 20), (49.8, 94, 20)], 1.1, tone=.05)
    BK = dict(rnd=.12, jit=1.6, streak=.1, lay=False)
    sheaf(s, 'hair', [(60, 24, -6), (69, 34, -8), (70, 50, -9), (77, 66, -4), (75, 80, -4), (83, 92, -4)], [(56, 28, -6), (60, 40, -10), (57, 54, -10), (62, 68, -8), (62, 82, -6), (68, 96, -6)], 24, 1.6, 1, -.02, **BK)
    sheaf(s, 'hair', [(44, 25, -6), (37, 34, -8), (35, 50, -9), (28, 66, -4), (30, 80, -4), (19, 93, -4)], [(48, 28, -6), (44, 40, -10), (46, 54, -10), (42, 68, -8), (41, 82, -6), (34, 96, -6)], 22, 1.6, 2, .02, **BK)
    for x, y, u in ((78, 80, 1), (76, 70, 1), (25, 78, -1), (29, 69, -1)): s.lock('hair', [(x - u * 4, y - 6, -3), (x, y, -3), (x + u * 5, y + 3, -3), (x + u * 7, y - 1, -3), (x + u * 4.6, y - 2.4, -3)], (.5, 1.1, 1, .7, .3), tone=.02)
    for sx in (-1, 1): q = F(sx * 14, 9, 3); s.lock('trim', [tuple(q), tuple(q + (0, 2.4, 0))], (.5, .6), tone=.1); s.lock('trim', [tuple(q + (0, 3, 0)), tuple(q + (0, 5.4, 0))], (.9, 1.5), tone=.05)
    def late(s, mood):
        sheaf(s, 'hair', [(49, 25.4, 11), (59, 25.6, 9), (67, 35, 4), (69, 50, 3), (75, 66, 8), (72, 80, 12), (77, 95, 13)], [(47, 29, 13), (53, 33.6, 13), (59.6, 39, 12), (64, 49, 6), (67, 64, 7), (62, 79, 13), (65, 96, 14)], 15, 1.35, 3, .08, .11, .8)
        sheaf(s, 'hair', [(46.6, 25.4, 11), (40.6, 28, 10), (36.4, 37, 5), (35, 50, 2), (30, 66, 7), (33, 81, 11), (27, 95, 12)], [(46.8, 29, 13), (43.8, 33, 12), (40.4, 39, 10), (38, 48, 5), (36.6, 62, 5), (40, 78, 10), (36, 96, 12)], 10, 1.3, 4, .10, .11, .7)
        for q in ([(60.4, 34, 13), (64.4, 44, 8), (62.8, 55, 9), (66, 63, 10), (62.6, 70, 12)], [(39.8, 35, 11), (37.4, 46, 8), (39.4, 57, 7), (36.6, 64, 8)]): s.lock('hair', q, (.5, .9, .8, .6, .3), tone=.2)
        brows(s, F, 'hair', mood, y=-5.4, thick=.8, n=1, out=10, z=(16.4, 15.2, 12), tone=-.2)
    ink = dict(K='2c1c28', w='fffaf2', W='dcccd0', i='34506c', I='6c90b0', P='182030', S='dc8c74', d='7c2034', m='b43c4c', l='dc6c70')
    return Person(s, F, [E(39, 43, '.KKKKKK', 'KKKKKKK', 'KiPPiwK', '.i*Piw.', '.IIIIw.', '.wIIw..', '..SSS..'), E(51, 43, '..KKKKKK..', '.KKKKKKKK.', 'KwwiPPiwKK', '.wwi*PiwK.', '.wwIIIIw..', '..wwIIww..', '...SSSS...')], ink, (48, 59, ['..mm.mm..', '.ddddddd.', '..mllmm..', '...mmm...']), late, None, lambda o: nosemark(blush(o, F, 'f0a088', (2.4, 1.2), ((-7, 7), (7.4, 7))), F))
def nosemark(o, F, c='dc8c74', tip=(5.8, 18.6)):
    a = F(0, *tip); x, y = int(round(a[0])), int(round(a[1])); dots(o, (c, x, y, 2, 1)); return o
def king():
    c = Clay(); F = Frame((45, 46, 0), rot(23, 3, -3)); N = (6.4, 21, 2.7); head(c, F, w=14.4, jaw=10.4, chin=15.4, cheek=1.1, nose=N, bridge=1.9, neck=9, neckto=(5, 30, -6)); cap(c, F); crown(c, F, -15, 16.8, -12, 0, 10)
    B = body(c, 'robe', 50, 78, 10, 1.02, 1.05); c.egg('front', B, (0, 15, 8), (11, 18, 11), k=3)
    s = scene(c, robe=ROYAL, front=GOLD, gold=GOLD, gem='3a0614 7c1024 c02838 f07070 ffd0c0', dark='1a1210 2c1c14 3c2818', hair=GREY, top=GREY, fur=FURK, clasp=GOLD); s.L = (-.42, -.6, .68); folds(s, 'robe', 9, 2.2); s.marks.update(robe=.035, gold=.02); nosework(s, F, N, -1)
    for y in np.arange(78, 92, 3.2):                                                # brocade: a net of raised gold thread
        for x in np.arange(38, 66, 4.6): s.press('front', [(x, y), (x + 2.3, y + 1.6), (x + 4.6, y)], .7, .8); s.press('front', [(x, y + 3.2), (x + 2.3, y + 1.6), (x + 4.6, y + 3.2)], .7, .8)
    for q in ([(37, 50), (39, 52), (39.6, 55)], [(41, 53), (45, 53.6), (47.6, 52.4)], [(42, 32.8), (50, 32), (57, 33.4)]): s.press('skin', q, (.4, .8, .4), -.5)
    s.solid(); g = np.random.default_rng(8); T = []
    for sx in (-1, 1):                                                              # the fur: a deep roll from the shoulders down the front, tuft over tuft
        for u in np.linspace(0, 1, 26):
            cx = 50 + sx * (12 + 12 * np.sin(u * 2.3) - 4 * u); cy = 67 + u * 26
            for k in range(6): x = cx + (k - 2.5) * 2.5 + g.random() * 1.6; y = cy + abs(k - 2.5) * .9 + g.random() * 1.6; T.append((y, x, sx, 12 - ((k - 2.5) / 2.5) ** 2 * 5 + 6 * u, k))
    for y, x, sx, z, k in sorted(T): s.lock('fur', [(x, y - 1.6, z), (x + sx * .4 + (g.random() - .5) * 1.2, y + .8, z + 1.4), (x + (k - 2.5) * .5 * sx * sx + (g.random() - .5) * 2.4, y + 3.4 + g.random(), z + .4)], (1.1, 1.5, .4), tone=(g.random() - .5) * .2 + .02 - abs(k - 2.5) * .03, vol=(50 + sx * 17, 84, -4), mix=.5, edge=.24, streak=.03)
    temples(s, F, 'hair', ((-8, 9), (-5, 11), (-1, 12), (3, 11)), w=1.7, loose=3.4, out=15.4); beard(s, F, 'hair', 17, 13.4, 8, 5, 1.7, curl=1, tone=.02)
    def late(s, mood): tash(s, F, 'hair', 9.8, 10, 4.6, 1.35, 5, tone=.06, up=dict(glad=1.5, sad=-.8).get(mood, 0), z=19.2); brows(s, F, 'hair', mood, y=-5.6, thick=1.2, n=3, tone=.02); forelock(s, F, 'hair', (-11, -9, -7, 8, 10), -13, -7, 1.3, -1.6)
    ink = dict(K='241820', w='fff6e8', W='dcc8bc', i='24446c', I='5080a8', P='101a2c', S='d6744e', d='5a1c20', m='b05040', l='d87860')
    return Person(s, F, [E(39, 46, '.KKKKKKK.', 'KKwiPPiwK', '.wwI*Piw.', '..SSSSSS.'), E(54, 46, 'KKKKKK.', 'WiPiWWK', '.I*iWW.', '.SSSSS.')], ink, (52, 62, ['.........', '..ddddd..', '...mmm...'], 1), late)
def frock(c, mat, x=50, y=78, yaw=10, wide=1.):
    B = Frame((x, y, -8), rot(yaw)); c.egg(mat, B, (0, 15, 0), (26 * wide, 22, 15), k=4)
    for s_ in (-1, 1): c.egg(mat, B, (s_ * 20.6 * wide, 9.6, -1), (9.6, 10, 9.6), k=6); c.bone(mat, B, (s_ * 23 * wide, 10, -2), (s_ * 27 * wide, 34, 2), 8.6, 9, k=5); c.bone(mat, B, (s_ * 3, -4, -3), (s_ * 18 * wide, 5, -2), 3.4, 6.4, k=5)
    return B
def plait(s, mat, pts, w=2.6, n=9, tone=0, vol=(50, 60, -10), loose=1, seed=1):
    """A plait: fat locks crossing left over right over left, all the way down."""
    c = curve(pts, 20); g = np.random.default_rng(seed); m = len(c)
    for i in range(n):
        a, b = c[int(i / n * (m - 1))], c[min(m - 1, int((i + 1.7) / n * (m - 1)))]; d = b - a; nrm = np.array([-d[1], d[0], 0]) / (np.hypot(d[0], d[1]) + 1e-6); k = w * (1 - .35 * i / n)
        for sg in ((-1, 1) if i % 2 else (1, -1)): s.lock(mat, [tuple(a + nrm * sg * k * .95 + (0, 0, .4)), tuple(a + d * .45 + nrm * sg * k * .62 + (0, 0, 2.2)), tuple(b - nrm * sg * k * .2 + (0, 0, 1.2))], (k * .45, k * .72, k * .3), tone=tone + (g.random() - .5) * .1 + .05 * sg, vol=vol, mix=.4, edge=.6, streak=.06)
    return s
KERCH = '2c0a10 5c1a20 902c30 b84844 d46c5c ec9c84 f8c8b0'; TEAL = '0a1c22 123238 1e4e50 306e6a 4c8e84 78b0a0 a4ccb8'; SHAWL = '2e1c10 583a1e 8a6432 b48e50 d4b478 ecd6a4 fcf0cc'
def net_mender():
    c = Clay(); F = Frame((55, 45, 0), rot(-24, 5, -4)); N = (6, 19, 1.8); lady(c, F, w=13, jaw=7.8, chin=14.8, nose=N, bridge=1.3, hollow=1.4, neck=5.8); cap(c, F, r=(15.4, 16, 18), at=(0, -8, -5))
    K = F.turn((0, -13.4, -4), pitch=-14, roll=5); c.egg('kerch', K, (0, 0, 0), (17.4, 12.4, 18), k=2); c.egg('kerch', K, (13, 9, -10), (5, 5, 6), k=4)
    B = frock(c, 'dress', 50, 78, -12, 1.02); c.egg('shawl', B, (0, 9, -1), (25, 14, 15.4), k=3); [c.egg('shawl', B, (s_ * 18, 8, -1), (10.6, 8.4, 10.6), k=4) for s_ in (-1, 1)]
    s = scene(c, dress=TEAL, shawl=SHAWL, kerch=KERCH, dot='fbe8c8 fff6e0', hair=GREY, top=GREY, knot=KERCH, tie=RED); s.inks['skin'] = s.inks['ear'] = R(FAIR); soft(s); s.sun = .5; s.marks.update(shawl=.03, dress=.03, kerch=.02, top=.08); folds(s, 'dress', 3, 2, 30, 72, 80); nosework(s, F, N, 1, -.7)
    for q in ([(39, 21), (50, 14), (64, 18)], [(38, 27), (50, 20.6), (66, 24)], [(58, 12), (64, 18), (70, 27)]): s.press('kerch', q, (.8, 1.5, .8), -1.2, .5)
    for x0 in np.arange(10, 96, 4.4):                                                # she mends nets, and her shawl is one: a knitted lattice
        for d in (-1, 1): s.press('shawl', [(x0 + d * 0, 68), (x0 + d * 6, 78), (x0 + d * 14, 92)], .62, -.9, 0, -.05)
    for q in ([(41, 51.6), (43, 53), (44, 55)], [(58, 51.6), (61, 51.6), (64, 50)], [(56, 53.4), (58, 56), (57.6, 59)], [(44, 34.4), (50, 33.6), (56, 34.6)]): s.press('skin', q, (.4, .8, .4), -.7)
    Y = [(43, 20), (52, 17), (61, 17), (69, 23), (47, 26), (57, 23.4), (65, 28), (40, 27), (50, 11.6), (60, 11)]; m = np.zeros_like(s.M, bool)
    for x, y in Y: m |= np.maximum(np.abs(s.gx - x), np.abs(s.gy - y)) < 1.0
    s.paint('kerch', m, 'dot'); s.solid()
    for q, t_ in (([(69, 34, -4), (74, 37, -3), (80, 35, -3), (84, 39, -3)], .05), ([(69, 36, -3), (73, 42, -2), (76, 48, -2), (81, 50, -3)], -.05), ([(68, 33, -2), (71, 36, 0), (72, 39, -1)], .1)): s.lock('knot', q, (2, 3, 2.6, .6), tone=t_, edge=.25, streak=.08)
    def late(s, mood):
        sheaf(s, 'hair', [(48, 32, 12), (58, 32.6, 11), (65.4, 40, 5), (67.4, 50, 2), (67, 60, 4)], [(47.4, 34, 14), (54, 36, 14), (60.6, 41, 11), (64, 50, 6), (65, 60, 6)], 9, 1.3, 3, .06, .12, .6, order='ab'); sheaf(s, 'hair', [(47, 32, 12), (41, 34, 9), (37.4, 42, 5), (36.6, 52, 3), (36, 61, 4)], [(46.6, 34, 13), (43.6, 36, 12), (40, 42, 9), (38.8, 51, 5), (38, 60, 5)], 6, 1.2, 4, .06, .12, .5, order='ab')
        plait(s, 'hair', [(66, 57, 7), (69, 68, 10), (67, 79, 15), (69, 95, 16)], 3.3, 9, .04, seed=2); plait(s, 'hair', [(37, 58, 6), (33.6, 68, 9), (36, 80, 14), (33, 95, 15)], 3, 9, .04, seed=3)
        for q in ([(60, 34, 13), (65.6, 40, 8), (70, 47, 6), (69, 52, 6)], [(43, 34, 12), (38, 41, 8), (34.6, 49, 5)]): s.lock('hair', q, (.4, .8, .7, .3), tone=.14)
        brows(s, F, 'hair', mood, y=-5.4, thick=.85, n=1, out=10, z=(16.4, 15.2, 12), tone=-.08)
    ink = dict(K='3a2228', w='fff6ec', W='dcc8c0', i='3c5048', I='6c8878', P='1c2420', S='dc8c74', d='8c3434', m='c46858', l='dc8870')
    return Person(s, F, [E(39, 44, '.KKKKK.', 'KiPPiwK', '.i*Piw.', '.wIIw..', '..SSS..'), E(51, 44, '..KKKKKK.', '.KwiPPiwK', 'K.wi*Piw.', '..wIIIw..', '...SSSS..')], ink, (47, 60, ['d.......d', '.ddddddd.', '...mmm...']), late, None, lambda o: nosemark(blush(o, F, 'f0a088', (2.6, 1.4), ((-7, 7), (7.4, 7))), F))
SUN = '4a1a18 7c342a b05840 e09060 f4b888 fcd8a4 ffecc4'
CHEST = '2c1410 50261a 7c4022 a45c30 c87e44 e4a464 f8cc90'; BLUED = '14203a 243a5c 3c5c84 5c80a8 84a8c8 b0cce0 d8e8f0'
def pip():
    """A village child: plain blue frock, white apron, one brown plait, and always about to ask something."""
    c = Clay(); F = Frame((46, 45.6, 0), rot(21, 4, 6)); lady(c, F, w=13.4, jaw=8.4, jawy=9, chin=12.8, chinw=3, cheek=1.15, nose=(5, 16.8, 1.2), neck=4.6, neckto=(5, 30, -5)); cap(c, F, r=(16.2, 17, 18.8), at=(0, -9, -4.4))
    B = frock(c, 'dress', 49.4, 79, 10, .84); c.egg('apron', B, (0, 17.4, 6.4), (12.6, 14, 12.4), k=3)
    s = scene(c, dress=BLUED, apron=WHITE, hair=CHEST, top=CHEST, collar=WHITE, tie=RED, strap=WHITE); s.inks['skin'] = s.inks['ear'] = R(SUN); soft(s); s.L = (-.42, -.6, .68); s.marks.update(dress=.03, top=.09, apron=.015); folds(s, 'dress', 7, 1.8, 32, 68, 80); s.press('apron', [(44, 82), (43, 88), (44, 94)], 1.4, -1); s.press('apron', [(55, 82), (56, 87), (55, 94)], 1.6, 1); s.solid()
    for q in ([(33, 75, 4), (36.6, 78, 10), (40, 84, 14), (40, 92, 15)], [(64, 75, 4), (62, 78, 10), (58, 83, 14), (58, 92, 15)]): s.lock('strap', q, 2.2, tone=.0, edge=.12, streak=.02)
    points(s, 'collar', (48.6, 72.6), 6.6, 7, 9, th=2, open_=1.4, rise=.6)
    sheaf(s, 'hair', [(38, 24, -4), (30, 34, -6), (28, 48, -7), (31, 61, -7), (36, 66, -6)], [(44, 24, -4), (36, 34, -6), (37, 48, -9), (40, 60, -9), (44, 64, -9)], 13, 2, 1, -.08, .12, 1, lay=False)
    def late(s, mood):
        sheaf(s, 'hair', [(51, 18.6, 5), (38, 20, 6), (30.6, 32, 4), (28.8, 46, 3), (31, 58, 6), (36.6, 64, 8)], [(52, 20, 9), (45, 23, 12), (38, 32, 11), (36, 43, 8), (37, 55, 8), (41, 61.6, 9)], 12, 1.9, 3, .03, .12, .7, order='ab')
        sheaf(s, 'hair', [(52, 20, 7), (60, 22, 5), (65, 31, 2), (66, 42, 0), (65.6, 50, 1), (64, 56, 2)], [(52.4, 21, 9), (58, 25, 9), (61.6, 33, 7), (63, 41, 5), (62.8, 47, 4), (62.4, 52, 4)], 6, 1.7, 4, -.02, .12, .6, order='ab')
        sheaf(s, 'hair', [(51, 21, 9), (42, 26, 15), (38.6, 35, 14), (39, 41, 13)], [(52, 21, 9), (59, 27, 13), (61.4, 35, 10), (61, 40.6, 9)], 9, 1.75, 5, .06, .12, .9)
        plait(s, 'hair', [(64, 50, 2), (67.6, 60, 6), (65.6, 71, 12), (68, 84, 13)], 4, 7, .02, seed=4); s.lock('tie', [(66.6, 82, 16), (69.4, 82.6, 16)], 1.5, tone=.05); [s.lock('hair', [(68, 83, 14), (68 + d, 87, 14), (68 + d * 1.8, 92, 13)], (1, 1.2, .4), tone=.05 * d) for d in (-1, 0, 1)]
        for q in ([(33, 40, 9), (30, 48, 6), (27.6, 51, 5)], [(38, 55, 6), (36, 60, 6), (37.4, 64, 6)]): s.lock('hair', q, (.6, .8, .3), tone=.08)
        brows(s, F, 'hair', mood, y=-6, thick=.95, n=1, inn=3.6, base=(0, -.5, .3), out=9.4, z=(16.6, 15.6, 12.4), tone=-.12)
    ink = dict(K='38201c', w='fff8ee', W='e0ccc0', i='4a2814', I='7c4a24', P='200e08', S='dc8c74', d='a04838', m='d47c60', l='e89878')
    e = [E(39, 43, '...KKKKK..', '.KKKKKKKK.', 'KKwiPPiwKK', '.wwi*PPiw.', '.wwiPPPiw.', '.wwIIPIIw.', '..wIIIIw..', '...SSSS...'), E(53, 43, '.KKKKK..', 'KKKKKKK.', 'KiPPiwKK', '.*PPiww.', '.PPPiww.', '.IPIIww.', '..III...', '..SSS...')]
    return Person(s, F, e, ink, (51, 58, ['d.......d', '.d.....d.', '..ddddd..', '...mmm...'], 1), late, None, lambda o: freckles(nosemark(blush(o, F, 'f4a88c', (3, 1.5), ((-7.6, 7), (7, 7))), F, tip=(5, 17.4)), F))
def freckles(o, F): [dots(o, ('e8a080', int(round(F(x, y, 13)[0])), int(round(F(x, y, 13)[1])), 1, 1)) for x, y in ((-6.4, 5.4), (-8.6, 6.4), (5.6, 5.4))]; return o
HONEY = '34180a 64340e 9c5c18 cc8c2c ecb84c fcdc80 fff4bc'; CREAM = '4c3428 7c5c44 b08e68 d8ba8c f0dcb0 fcf2d4 fffcec'; LEAF = '10200c 1e3c14 345e1e 54842c 80ac48 b0d074'
def beekeeper():
    c = Clay(); F = Frame((46.4, 45, 0), rot(23, 3, 5)); lady(c, F, w=13.2, jaw=8, chin=13.6, cheek=1.1, neckto=(5, 30, -5)); cap(c, F, r=(15.8, 16, 18.4), at=(0, -8.4, -5)); C = strawhat(None, c, F, None, pitch=-15, roll=-8, r=30)
    B = frock(c, 'dress', 50, 78, 10, .92); c.egg('bib', B, (0, 17, 4), (12, 14, 12.4), k=3)
    s = scene(c, dress=CREAM, bib=WHITE, straw=STRAW, band='4a2006 84400c b86414 dc8c24 f4b850 fcdc90', hair=HONEY, top=HONEY, strap=LEAF, collar=WHITE); s.inks['skin'] = s.inks['ear'] = R(SUN); soft(s); s.L = (-.42, -.6, .68); s.marks.update(dress=.03, top=.08, straw=.04); folds(s, 'dress', 11, 2, 31, 70, 80); ends = weave(s, C, 30); s.solid(); ends()
    for q in ([(34, 71, 4), (37, 77, 11), (40, 85, 15), (40, 93, 16)], [(66, 71, 4), (64, 77, 11), (60, 85, 15), (60, 93, 16)]): s.lock('strap', q, 2.5, tone=.02, edge=.16)
    points(s, 'collar', (49, 72.4), 7, 7, 10, th=2, open_=1.6, rise=.6)
    for x, y in ((49, 84), (47.4, 86), (50.6, 86), (49, 88)): s.lock('band', [(x, y, 19), (x + .4, y, 19)], .9)
    sheaf(s, 'hair', [(36, 36, -6), (30, 46, -8), (28, 60, -6), (24, 74, 2), (27, 90, 4)], [(44, 36, -6), (38, 46, -10), (38, 60, -10), (35, 74, -2), (37, 92, 2)], 13, 2.4, 1, -.05, .13, 1.6, lay=False)
    def late(s, mood):
        sheaf(s, 'hair', [(41, 32, 13), (35.4, 38, 9), (33, 50, 5), (29, 64, 7), (31, 78, 11), (27, 92, 12)], [(48, 33, 15), (40.6, 37, 13), (37.4, 47, 9), (36.4, 60, 7), (38, 74, 11), (35, 90, 13)], 9, 1.95, 3, .05, .11, 1, order='ab')
        sheaf(s, 'hair', [(54, 32, 12), (62, 37, 6), (65.4, 47, 2), (66, 60, 3), (70, 72, 7), (67.4, 84, 9)], [(50, 33, 14), (59, 37, 11), (62.4, 44, 7), (62.6, 56, 4), (65, 68, 6), (63.6, 80, 10)], 6, 1.9, 4, .02, .11, .9, order='ab')
        sheaf(s, 'hair', [(47, 32, 13), (43, 36, 15), (41, 41, 13)], [(50, 32, 13), (56, 36, 14), (59.4, 41, 11)], 6, 1.6, 5, .06, .1, .8)
        brows(s, F, 'hair', mood, y=-4.8, thick=.8, n=1, inn=3.4, base=(0, -.5, .3), out=9.6, z=(16.6, 15.6, 12.4), tone=-.02)
    ink = dict(K='38201c', w='fff8ee', W='e0ccc0', i='34541c', I='6c9c30', P='182008', S='dc8c74', d='a04838', m='d47c60', l='e89878')
    e = [E(39, 43, '..KKKKK...', '.KKKKKKKK.', 'KwwiPPiwKK', '.wwi*PIwK.', '..wIIIIw..', '..wwIIw...', '...SSS....'), E(53, 43, '.KKKKK..', 'KKKKKKK.', 'KiPPiwwK', '.*PIwww.', '.IIIww..', '..IIw...', '..SSS...')]
    return Person(s, F, e, ink, (51, 59, ['.........', 'd......d.', '.dddddd..', '..mmm....'], 1), late, None, lambda o: nosemark(blush(o, F, 'f4a88c', (2.8, 1.3), ((-7.6, 7), (7, 7))), F))
OWLB = '1c100c 38221a 5a3a26 7e5638 a47a50 c8a274 e4cca0'; OWLC = '5a3c28 8a6444 b4906a d8bc94 f0dcb8 fcf0d8 fffaec'
def owl():
    """An old owl with its head on one side: rows of soft feathers, two pale dishes round the eyes, heavy lids."""
    c = Clay(); F = Frame((47, 42, 0), rot(17, 6, 9)); B = Frame((51, 84, -6), rot(-10)); c.egg('body', B, (0, 6, 0), (31, 27, 22)); c.egg('head', F, (0, -1, 0), (29, 24, 24), k=4); c.egg('head', F, (0, -8, 6), (22, 16, 18), k=6)
    for s_ in (-1, 1): c.egg('disc', F, (s_ * 11.4, 2.6, 15), (13.4, 14.4, 9), k=2)
    for s_ in (-1, 1): c.egg('disc', F, (s_ * 10.6, 2.4, 27), (9, 9.6, 6.4), k=3, sign=-1)
    c.bone('beak', F, (0, 3, 25), (0, 12, 27.6), 2.7, 1, k=1)
    s = scene(c, body=OWLB, head=OWLB, disc=OWLC, beak='3a1c08 7a4412 b87424 e0a03c f8d078', f=OWLB, light=OWLC, d='1c100c 2c1810 4a2c1c'); s.solid(); g = np.random.default_rng(5)
    def rows(y0, y1, dy, dx, ok, mat, w, ln, vol, tone=0, rnd=.1, tip=None):
        for r_, y in enumerate(np.arange(y1, y0, -dy)):
            for x in np.arange(-2 + (r_ % 2) * dx / 2, 103, dx):
                x_, y_ = x + g.random() - .5, y + (g.random() - .5) * 1.2; j, i = int(np.clip(y_ * S, 0, H * S - 1)), int(np.clip(x_ * S, 0, W * S - 1)); m = s.M0[j, i]
                if m < 0 or not ok(x_, y_, s.names[m]): continue
                z = s.Z0[j, i]; sw = (x_ - vol[0]) * .05; q = [(x_, y_ - ln * .5, z + .3), (x_ + sw * .5, y_ + ln * .1, z + 1.3), (x_ + sw, y_ + ln * .6, z + 1.0)]; t_ = tone + (g.random() - .5) * 2 * rnd; s.lock(mat, q, (w * .7, w, w * .45), tone=t_, vol=vol, mix=.62, edge=.3, streak=.04, lift=.6)
                if tip and g.random() < tip: s.lock('d', [(x_ + sw * .6, y_ + ln * .2, z + 2.6), (x_ + sw, y_ + ln * .55, z + 2.4)], (.5, 1.0), tone=.3)
    s.M0, s.Z0 = s.M.copy(), s.Z.copy(); s.names_ = list(s.names)
    side = lambda x: abs(x - 48) > 16 + 3 * np.sin(x)
    rows(60, 96, 3.6, 4.2, lambda x, y, n: n == 'body' and not side(x), 'light', 1.9, 5, (48, 90, -20), -.12, .08, .5); rows(58, 97, 4.4, 5, lambda x, y, n: n == 'body' and side(x), 'f', 2.5, 7.4, (51, 86, -14), .02, .12)
    q = lambda *p: tuple(F(*p))
    for sx in (-1, 1):                                                              # ear tufts, leaning back
        for k in range(6): s.lock('f', [q(sx * (12 + k * 1.5), -13 + k * .5, 12 - k), q(sx * (18 + k * 1.2), -22 + k * 1.2, 6 - k), q(sx * (23.6 + k * .6 + g.random() * 2), -29 + k * 3 + g.random() * 2, 0 - k)], (1.6, 2.4, .4), tone=(.16, .04, -.05, .1, -.08, -.14)[k], vol=F(0, -4, -8), mix=.4, edge=.3)
    rows(14, 66, 3, 3.8, lambda x, y, n: n == 'head', 'f', 1.9, 4.6, tuple(F(0, 0, -10)), .02, .13)
    for sx in (-1, 1):                                                              # the dishes: feathers run out from the eye like rays
        for ring_, (r0, r1, w, t_) in enumerate(((9, 15.4, 1.5, -.1), (5, 12, 1.4, .08))):
            for a in g.permutation(np.linspace(0, 6.28, 30)[:-1]):
                u = (np.cos(a), np.sin(a))
                if u[0] * sx < -.72: continue
                e = r1 * (1 + .06 * g.random()); s.lock('light', [q(sx * 11 + u[0] * r0, 2.4 + u[1] * r0, 23), q(sx * 11 + u[0] * (r0 + e) / 2, 2.4 + u[1] * (r0 + e) / 2, 23.6 - ring_ * -.6), q(sx * 11 + u[0] * e, 2.4 + u[1] * e, 19.6)], (w * .7, w, .5), tone=t_ + (g.random() - .5) * .12, vol=F(sx * 11, 2, 0), mix=.4, edge=.3, streak=.04)
        for k in range(5): s.lock('f', [q(sx * 1.5, 1 - k, 26), q(sx * (8 + k), -9 - k * .7, 24), q(sx * (18 + k), -13.4 - k * .8, 17), q(sx * 24.6, -17 - k * 1.2, 10)], (1, 1.7, 1.4, .4), tone=(-.12, .05, .16, .02, .1)[k], vol=F(0, 0, -6), mix=.4)
    for k in range(9): s.lock('light', [q((k - 4) * .5, 5, 26), q((k - 4) * 1.1, 10, 25.6), q((k - 4) * 1.6, 15 + g.random() * 2, 22)], (.8, 1.1, .4), tone=.05 * (k % 3) - .05)
    c2 = [q(0, 1, 27), q(.2, 5, 29.4), q(0, 10, 29), q(-.4, 13, 27)]; s.lock('beak', c2, (1.4, 2.7, 2, .6), tone=.02, mix=.3, edge=.3)
    s.light(); s.dots().lines().tidy(); o0 = s.picture(); F_ = {}
    ink = dict(K='1c0e0c', i='a05c14', I='d89424', j='f8c848', y='fce890', P='140a0a', b='7e5638', B='a47a50', D='5a3a26'); ink['*'] = 'ffffff'
    E1 = ['..KKKKKKKK..', '.KBBBBBBBBK.', 'KbbbbBBbbbbK', 'KKKKKKKKKKKK', 'KiIPPPPPPIiK', 'KIIP**PPPIIK', 'KIjPP*PPPjIK', '.KIjPPPPjIK.', '..KjjyyjjK..', '...KKKKKK...']; E2 = ['...KKKKKK..', '.KKBBBBBBK.', 'KbbbbBBbbbK', 'KKKKKKKKKKK', 'KIPPPPPPIiK', 'KP**PPPIIiK', 'KIP*PPPjIIK', '.KIPPPjjIK.', '..KjyyjjK..', '...KKKKK...']
    SH_ = ['............', '..bBBBBBBb..', '.bBBBBBBBBb.', '.BBBBBBBBBB.', '.BBBBBBBBBB.', 'KbBBBBBBBBbK', 'KKbBBBBBBbKK', '.KKKbbbbKKK.', '...KKKKKK...', '............']
    a, b = F(-11, 3, 20), F(11, 3, 20); at = [(int(round(a[0])) - 6, int(round(a[1])) - 5), (int(round(b[0])) - 5, int(round(b[1])) - 5)]; m = F(0, 12, 28); mx, my = int(round(m[0])), int(round(m[1]))
    for m_ in ('idle', 'talk', 'talk2', 'blink'):
        o = o0.copy(); [stamp(o, *at[i], [r[:11] if i else r for r in SH_] if m_ == 'blink' else (E1, E2)[i], ink) for i in (0, 1)]
        if m_.startswith('talk'): n = 4 if m_ == 'talk' else 2; dots(o, ('2a0c10', mx - 2, my, 4, n), ('c05058', mx - 1, my + 1, 2, max(1, n - 2)), ('b87424', mx - 2, my + n, 4, 1), ('7a4412', mx - 1, my + n + 1, 2, 1))
        F_[m_] = o
    return F_
ALL = {'nobleman': nobleman, 'old-lord': old_lord, 'harbourmaster': harbourmaster, 'sweeper': sweeper, 'fisher': fisher, 'farmer': farmer, 'queen': queen, 'king': king, 'net-mender': net_mender, 'pip': pip, 'beekeeper': beekeeper, 'owl': owl}
def one(k): r = ALL[k](); return (r if isinstance(r, dict) else play(r, ['idle']))['idle']
def allof(k): r = ALL[k](); return r if isinstance(r, dict) else play(r)
if __name__ == '__main__':
    import sys, time; from concurrent.futures import ProcessPoolExecutor; t = time.time(); a = sys.argv[1:]
    if a[0] == 'row':
        with ProcessPoolExecutor(3) as ex: see('osk', *ex.map(one, a[1:]), 'cook')
    else: F = play(ALL[a[0]](), a[1:] or ['idle']); see('osk', *F.values(), 'cook')
    print(time.time() - t)
