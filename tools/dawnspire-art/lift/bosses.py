"""The bosses: his picture 36 for fights (34 for the princess), 32 for the map, 25 for the wardens, 51 for the wizard,
and the ones he didn't draw, built in clay.py out of the same inks."""
import sys, os, time, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from foes import *; from clay import *; from foelift import B as FB, sheetgrid
import lift as LL
from numpy import sin as _s, cos as _c, pi
sin = lambda t: _s(2 * pi * t); cos = lambda t: _c(2 * pi * t)
K36 = 1792 / 1500
bx = lambda x0, y0, x1, y1: tuple(int(v * K36) for v in (x0, y0, x1, y1))
BIG_ = {'twokings': ('36', bx(28, 92, 355, 550)), 'strawking': ('36', bx(392, 70, 658, 553)), 'mill': ('36', bx(655, 60, 1112, 553)), 'tangle': ('36', bx(1074, 172, 1492, 553)), 'pond-man': ('36', bx(6, 742, 407, 1066)), 'bookwyrm': ('36', bx(407, 694, 750, 1060)), 'firstwarden': ('36', bx(756, 698, 1103, 1062)), 'eye': ('36', bx(1100, 603, 1488, 1068)), 'becalyn': ('34', bx(1084, 568, 1344, 1072))}
SIZE = dict(twokings=3., strawking=3., mill=2.9, tangle=2.9, firstwarden=2.6, eye=2.9, becalyn=2.9); SIZE['pond-man'] = 2.6; SIZE['bookwyrm'] = 2.6
def raise_(o, g=.88, sat=1.12):
    """A little more light and colour than on his grey, so they stand out from a painted place."""
    q = o.copy(); v = (o[..., :3] / 255.) ** g; m = v.mean(-1, keepdims=True); q[..., :3] = np.round(np.clip(m + (v - m) * sat, 0, 1) * 255); return q
def big_(k, kk=48, size=None):
    """One of his, bigger than its own dots so it's twice a hero's height like in 34, with the sheet's grey out of the gaps. Nothing here had a shadow drawn under it."""
    n, b = BIG_[k]; bare_of(n); g = ground(sheet(n)); was = LL.ground
    try: LL.ground = lambda a: np.array([0, 90, 0.]); o = redot(n, b, size=size or SIZE[k], k=kk)
    finally: LL.ground = was
    d = np.sqrt(((lab(o[..., :3]) - lab(g)) ** 2).sum(-1)); m = (d < 1.7) & (o[..., 3] > 0) & (k not in ('pond-man', 'bookwyrm')); l, c = nd.label(m)
    if c: z = nd.sum(m, l, range(1, c + 1)); o[np.isin(l, 1 + np.where(z > 20)[0])] = 0
    o = raise_(trim(alone(tidy(o))))
    if k in ('tangle', 'pond-man'): # dark things in a dark wood: the darks stay, the lights come up, and there's more green in them
        m = o[..., 3] > 0; v = o[..., :3].astype(float); l = v @ [.3, .59, .11]; a, z = np.percentile(l[m], [3, 99]); t = np.clip((l - a) / (z - a), 0, 1); f = (12 + 190 * t ** 1.15) / np.maximum(l, 6); eye = (chroma(o) < 14) & (light(o) > 62) if k == 'tangle' else np.zeros_like(m); w = np.array([.84, 1.1, .78]) if k == 'tangle' else np.array([.9, 1.08, .8]); g = l[..., None]; v = (g + (v - g) * 1.35) * f[..., None] * np.where(eye[..., None], 1, w); o[..., :3] = np.where(m[..., None], np.clip(v, 0, 255), 0).astype(np.uint8)
    if k == 'tangle': o[:12, :14] = 0
    if k == 'pond-man': y, x = np.mgrid[0:o.shape[0], 0:o.shape[1]]; m = (x > 6) & (x < 43) & (y > 104) & (y < 124) & (light(o) > 40); o[m] = np.clip(o[m] * np.array([1.05, .84, 1.45, 1]), 0, 255).astype(np.uint8) # the lily
    return o
WHOS = {}
def boss(f): WHOS[f.__name__.replace('_', '-')] = f; return f
class Boss(Pup):
    """Big ones: no sleeping in a fight, slower, and room to swing."""
    L, T, Rt = 80, 50, 80
    def sleep(s): return s.idle()[:1]
    def acts(s, n=8, fps=6, **more):
        F = []; A = {}
        for name, fr in [('idle', s.idle(n)), ('wind', s.wind()), ('attack', s.attack()), ('hurt', s.hurt()), ('trick', s.tricks()), *[(k, v(s) if callable(v) else v) for k, v in more.items()], *([] if 'fall' in more else [('fall', s.fall())])]:
            A[name] = [len(F), len(fr)]; F += fr
        A['idle'] += [fps]; return F, A
def glowing(o, x, y, r, col, ph, reach=1.):
    """Light that comes apart into dots as it goes out."""
    H, W = o.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; m = (o[..., 3] == 0) & ((1.15 + .3 * sin(ph) - np.hypot(xx - x, yy - y) / r) * reach > b); q = o.copy(); q[m] = hexc(col); return q
def dust(o, y, x0, x1, ph, cols=('b8ac98', '8a8070'), n=9, up=16, r=5):
    for i in range(n):
        u = (ph + i / n) % 1; x = x0 + (x1 - x0) * ((i * .618) % 1); o = puff(o, x + (x - (x0 + x1) / 2) * u * .3, y - u * up, r * (1 - u * .5), cols[i % len(cols)], 1 - u)
    return o
def crumb(o, n, seed, cols, y0, y1, x0, x1):
    g = np.random.default_rng(seed); return specks(o, [(x0 + (x1 - x0) * g.random(), y0 + (y1 - y0) * g.random()) for _ in range(n)], [cols[i % len(cols)] for i in range(n)])

def slide_part(o, dx, dy): return o
def curve(pts, n=7):
    """Points on a smooth line through these (Catmull and Rom's), each with its thickness."""
    P = np.array([pts[0], *pts, pts[-1]], float); out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False): out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(P[-1])]
# ---- the two kings
GOLD = ('20180f', '43341d', '6b5626', '97803a', 'b8a04c', 'd6c06a', 'f0e09a')
_kings = {}
def kings():
    if not _kings:
        o = big_('twokings'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; r, b = o[..., 0].astype(int), o[..., 2].astype(int); blue = (b > r + 16) & (o[..., 3] > 0) & (x >= 48) & nd.binary_opening((b > r + 12), iterations=1); m = np.zeros((H, W), bool)
        for j in range(H):
            xs = np.where(blue[j])[0]
            if len(xs): m[j, max(0, xs[0] - 1):] = True
        m |= x > 63; m[:128] |= x[:128] > 61; g = o.copy(); g[m] = 0; bl = o.copy(); bl[~m] = 0; bl = trim(tidy(bl)); c = 87 - np.where((m & (o[..., 3] > 0)).any(0))[0][0]
        L = light(bl); on_ = bl[..., 3] > 0; as_gold = bl.copy(); qs = np.quantile(L[on_], np.linspace(0, 1, len(GOLD) + 1)); gl = light(o); gm = ~m & (o[..., 3] > 0); ramp = np.quantile(gl[gm], np.linspace(.02, .98, 24)); gp = o[gm]; go = gl[gm]; rank = np.searchsorted(np.sort(L[on_]), L) / max(1, on_.sum()); srt = gp[np.argsort(go, kind='stable')]; as_gold[on_] = srt[np.clip((rank[on_] * (len(srt) - 1)).astype(int), 0, len(srt) - 1)]
        w = np.zeros((H, W + 20, 4), np.uint8); X0 = R(37.5 + 6 - c); lo = as_gold.copy(); lo[:128] = 0; w[H - bl.shape[0]:, X0:X0 + bl.shape[1]] = lo; gg = np.zeros_like(w); gg[:, 6:6 + W] = g; gg[134:] = 0; w = over(w, gg); _kings['gold'] = trim(tidy(w)); _kings['blue'] = bl
    return _kings
def king(k, eyes):
    o = kings()[k]; H, W = o.shape[:2]; col = {'gold': 'fff6c0', 'blue': 'd8f4ff'}[k]; em = lambda s: sum((s.box(x - 1, y - 1, w + 2, h + 2) for x, y, w, h in eyes), np.zeros(s.o.shape[:2], bool)) & (light(s.o) > 58)
    def parts(s, o, ph): return mixed(o, em(s), col, .5 + .5 * sin(ph))
    p = Boss(o, eyes, (R(H * .5), R(H * .72)), parts=parts, breath=1); f = lambda d, x=0, y=0, side=0: slide(turn(p.base(.3), d, *p.at(W * (.5 + side), H - 2)), x, y)
    p.idle = lambda n=8: [turn(p.base(i / 8, i == 6), 1.1 * sin(i / 8), *p.at(W / 2, H)) for i in range(8)]
    p.wind = lambda: [f(5, side=.35), f(11, 3, 0, side=.35)]
    p.attack = lambda: [f(-6, -4, -20), dust(f(-16, -10, -6, side=-.4), p.T + H - 1, p.L - 14, p.L + W, .2), dust(f(-13, -9, 0, side=-.4), p.T + H - 1, p.L - 18, p.L + W, .5), f(-4, -3, 0, side=-.4)]
    p.hurt = lambda: [slide(turn(p.base(.3, True), 7, *p.at(W * .85, H)), 4), turn(p.base(.4, True), 3, *p.at(W * .85, H))]
    p.trick = lambda s: [p.low(p.o, 6), slide(mixed(p.o, em(p), 'ffffff', 1.), 0, -12), dust(p.low(p.o, 5), p.T + H - 1, p.L - 10, p.L + W + 10, .4)]
    def crack(o, n):
        g = np.random.default_rng(3); o = o.copy(); on_ = o[..., 3] > 0
        for i in range(n):
            x, y = p.L + W * (.3 + .4 * g.random()), p.T + H * (.25 + .6 * g.random())
            for _ in range(16):
                X, Y = R(x), R(y)
                if on_[Y, X]: o[Y, X] = hexc('16121c')
                x += g.choice((-1, 0, 1)); y += 1
        return o
    def heap_(u): # goes to pieces: slices of it slide off one another
        o = crack(p.base(.3, True), 9); q = np.zeros_like(o); n = 7; Hh = H / n; g = np.random.default_rng(7)
        for i in range(n):
            a, b = R(p.T + i * Hh), R(p.T + (i + 1) * Hh); piece = np.zeros_like(o); piece[a:b] = o[a:b]; d = (n - 1 - i); fallen = min(1, u * 1.3) * d * Hh * .68; piece = turn(piece, (g.random() - .5) * 50 * u, p.L + W / 2, (a + b) / 2) if d else piece; q = over(q, slide(piece, (g.random() - .5) * 60 * u * (d > 0), fallen))
        q[p.T + H:] = 0; return dust(q, p.T + H - 1, p.L - 20, p.L + W + 20, u, n=14, up=26, r=8) if u > .2 else q
    return p, W // 2, lambda: [slide(turn(crack(p.base(.3, True), 5), 6, *p.at(W * .8, H)), 2), heap_(.35), heap_(.7), heap_(1.)]
@boss
def twokings():
    p, ax, fall = king('gold', [(23, 47, 7, 5), (45, 47, 8, 5)]); fr = fall(); F, A = p.acts(fall=fr, rise=[fr[3], fr[2], fr[1], fr[0]]); return p, F, A, ax
@boss
def twoking():
    p, ax, fall = king('blue', [(22, 46, 7, 6), (45, 46, 7, 6)]); fr = fall(); F, A = p.acts(fall=fr, rise=[fr[3], fr[2], fr[1], fr[0]]); return p, F, A, ax

# ---- the straw king
@boss
def strawking():
    o = big_('strawking'); H, W = o.shape[:2]; la = lambda s: s.poly((-2, 176), (-2, 128), (10, 108), (22, 86), (28, 84), (29, 126), (22, 150), (20, 178)); ra = lambda s: s.poly((100, 178), (100, 128), (92, 104), (84, 82), (72, 74), (68, 80), (76, 116), (72, 150), (76, 178)); head = lambda s: s.poly((-2, -2), (100, -2), (96, 88), (66, 80), (26, 80), (2, 92)); em = lambda s: (s.box(29, 43, 10, 10) | s.box(49, 43, 10, 10)) & (light(s.o) > 74)
    def pose(s, ph, l=(0, 0, 0), r=(0, 0, 0), h=(0, 0, 0), eye=None):
        q = s.o
        for m, (dx, dy, d), (jx, jy) in ((la(s), l, (27, 86)), (ra(s), r, (70, 78))): q = bend(q, m, dx, dy, d, s.at(jx, jy), 30) if abs(d) < 18 else slide_part(turn(q, d, *s.at(jx, jy), m=m), dx, dy)
        q = bend(q, head(s), *h, s.at(47, 82), 10) if any(h) else q; q = mixed(q, (light(q) > 74) & (q[..., 0] > 200) & s.box(20, 30, 60, 34), eye or 'ffb040', .5 - .5 * cos(ph) if eye is None else 1.); return wave(q, s.box(-2, -4, 104, 26), 1.6, 15, -ph, s.T + 22, s.T)
    def parts(s, o, ph): return pose(s, ph, (0, 0, 3 * sin(ph)), (0, 0, -3 * sin(ph + .15)), (0, R(sin(ph) * .7), 1.5 * sin(ph)))
    p = Boss(o, [], (112, 150), parts=parts, breath=2)
    p.wind = lambda: [lean(pose(p, .2, (0, 0, 40), (0, 0, 8)), 4), lean(pose(p, .4, (0, -2, 78), (0, 0, 14), (0, 0, 5)), 8)]
    p.attack = lambda: [slide(lean(pose(p, .5, (0, 0, 96), (0, 0, 10)), -4), -3), slide(lean(p.low(pose(p, .6, (-6, 0, 44), (0, 0, 16), (-3, 2, -7)), 3), -16), -8), slide(lean(p.low(pose(p, .7, (-4, 2, -6), (0, 0, 12), (-3, 3, -8)), 6), -14), -8), lean(pose(p, .8, (0, 0, -4), (0, 0, 4)), -5)]
    p.trick = lambda s: [p.low(pose(p, .2, (0, 0, 60), (0, 0, -60)), 4), pose(p, .5, (0, 0, 88), (0, 0, -88), (0, -3, 0)), p.low(pose(p, .8, (0, 0, 84), (0, 0, -84), (0, -1, 3)), 1)]
    p.hurt = lambda: [slide(lean(pose(p, .3, (0, 0, -20), (0, 0, -30), (3, 0, 12)), 10), 4), lean(pose(p, .4, (0, 0, -8), (0, 0, -12), (1, 0, 5)), 4)]
    out = lambda n, q=0: dust(lean(drop(pose(p, .3, (0, 0, -12 - q), (0, 0, 14 + q), (0, 0, 8), '4a3a20'), n, p.T + 30, p.T + 178), 6), p.T + H - 1, p.L, p.L + W, n / 130, ('b8a04c', '6b5626'), 10, 26, 6); F, A = p.acts(fall=[pose(p, .3, (0, 0, -20), (0, 0, -30), (3, 0, 12), 'fff0a0'), out(40), out(88, 8), out(126, 12)]); return p, F, A, 48

# ---- the mill
@boss
def mill():
    o = big_('mill'); H, W = o.shape[:2]; cx, cy = 91, 88; o[poly(o.shape, (186, 150), (180, 150), (176, 202), (186, 202))] = 0
    ul = poly(o.shape, (33, -1), (-1, 40), (18, 76), (62, 80), (84, 92), (95, 84), (78, 62)); arms = ul | poly(o.shape, (152, -1), (186, 40), (166, 78), (120, 80), (98, 92), (88, 84), (106, 62)) | poly(o.shape, (84, 84), (0, 134), (-1, 150), (30, 184), (46, 176), (72, 126), (94, 98)) | poly(o.shape, (98, 84), (184, 134), (186, 146), (166, 162), (150, 182), (112, 126), (90, 98))
    y, x = np.mgrid[0:H, 0:W]; core = poly(o.shape, (91, 28), (112, 52), (118, 76), (144, 88), (130, 96), (132, 112), (144, 160), (156, 170), (158, 202), (24, 202), (30, 168), (42, 154), (52, 112), (52, 96), (40, 88), (66, 76), (72, 50)); body_ = o.copy(); body_[arms | ~core] = 0; body_ = body_ if False else body_
    gap = core & (body_[..., 3] == 0) & (y < 178); src = body_[..., 3] > 0; mir = body_[:, ::-1]; sh = 2 * cx - (W - 1); mr = np.zeros_like(body_); mr[:, max(0, sh):W + min(0, sh)] = mir[:, max(0, -sh):W - max(0, sh)]; t = gap & (mr[..., 3] > 0); body_[t] = mr[t]; gap &= body_[..., 3] == 0; i = nd.distance_transform_edt(body_[..., 3] == 0, return_distances=False, return_indices=True); n = (noise(H, W, 3, 4) * 7 - 3).astype(int); jj = np.clip(i[0] + n, 0, H - 1); f = body_[jj, i[1]]; bad = f[..., 3] == 0; f[bad] = body_[i[0], i[1]][bad]; body_[gap] = f[gap]; body_ = tidy(body_); c = Clay(W, H, 5); c.ball(cx, cy, 8, 8, BARK, z=4); c.ball(cx, cy, 3.4, 3.4, ('24141a', '4a4440', '7a7264', 'a89c84'), z=9); hub = c.done()
    sail = o.copy(); sail[~ul] = 0; sail[np.hypot(x - cx, y - cy) < 9] = 0; S = 34; wide_ = 60; big_b = pad(body_, wide_, S, wide_); big_s = pad(sail, wide_, S, wide_, 40); hb = pad(hub, wide_, S, wide_); X, Y = cx + wide_, cy + S; quad = [turn(big_s, 90 * q, X, Y)[:H + S] for q in range(4)]; allq = np.zeros_like(big_b)
    for q in quad: allq = over(allq, q)
    big_q = np.zeros((H + S + 40, W + 2 * wide_, 4), np.uint8)
    for q in range(4): big_q = over(big_q, turn(big_s, 90 * q, X, Y))
    mouth = lambda s: poly(big_b.shape, (62 + wide_, 124 + S), (118 + wide_, 124 + S), (118 + wide_, 172 + S), (62 + wide_, 172 + S)); low_ = lambda b, n: drop(b, n, 180 + S, 198 + S)
    def frame(a, n=0, l=0, sx=0, tilt=0, chew=0):
        b = big_b
        if chew: b = drop(b, chew, 134 + S, 150 + S) if chew > 0 else grow(b, -chew, 134 + S, 150 + S)
        b = low_(b, n); s_ = slide(turn(big_q, a, X, Y)[:H + S], 0, n + (chew if chew else 0)); q = over(over(b, s_), slide(hb, 0, n + (chew if chew else 0))); q = lean(q, l) if l else q; q = turn(q, tilt, X, H + S - 1) if tilt else q; return slide(q, sx)
    p = Boss(o, room=(wide_, S, wide_)); fr = dict(idle=[frame(i * 7.5, R(1 - cos(i / 12))) for i in range(12)], wind=[frame(-8, 2, 5), frame(-22, 4, 10)], attack=[frame(20, 0, -8, -4, 0, -5), frame(56, 1, -14, -9, -3, -9), frame(80, 3, -10, -8, -2, 9), frame(90, 1, -4, -3)], hurt=[frame(-10, 3, 10, 5, 3), frame(-4, 2, 5, 2, 1)], trick=[frame(12, 4, 0, 0, 0, 6), frame(42, 0, 0, 0, 0, -9), frame(76, 0, 0, 0, 0, -7)])
    fr['fall'] = [frame(10, 4, 8, 4, 4), dust(drop(frame(24, 6, 10, 6, 8), 40, 40 + S, 190 + S), H + S - 1, wide_, W + wide_, .2, n=12, r=8), dust(drop(frame(31, 8, 6, 6, 10), 84, 30 + S, 194 + S), H + S - 1, wide_, W + wide_, .45, n=14, r=9, up=30), dust(drop(frame(35, 8, 4, 6, 12), 122, 20 + S, 197 + S), H + S - 1, wide_, W + wide_, .7, n=14, r=9, up=36)]
    F = []; A = {}
    for k, v in fr.items(): A[k] = [len(F), len(v)]; F += v
    A['idle'] += [6]; return p, F, A, cx

VINE = ('0a120e', '16241a', '2a3e24', '4a6230', '7c9444')
# ---- the tangle
@boss
def tangle():
    o = big_('tangle'); o[:14, :14] = 0; H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; rim_ = lambda s: s.poly((-4, -4), (174, -4), (174, 134), (150, 134), (142, 60), (110, 34), (56, 34), (30, 60), (22, 134), (-4, 134))
    def parts(s, o, ph): o = wave(o, rim_(s) & s.box(-4, -4, 180, 44), 2.2, 34, -ph, s.T + 40, s.T); o = wave(o, rim_(s) & s.box(-4, 30, 36, 110), 1.8, 40, ph, s.L + 30, s.L, up=True); return wave(o, rim_(s) & s.box(142, 30, 34, 110), 1.8, 40, ph + .4, s.L + 142, s.L + 172, up=True)
    p = Boss(o, [(61, 62, 19, 18, '223024'), (88, 62, 19, 18, '223024')], (92, 138), parts=parts, breath=2)
    def whip(o, pts, seed=2):
        """A root of it, out over the ground."""
        c = Clay(o.shape[1], o.shape[0], seed); P_ = curve(pts); c.limb([(a + p.L, b + p.T, r) for a, b, r in P_], VINE); c.limb([(a + p.L + 3 * np.sin(i * .5), b + p.T + 3 * np.cos(i * .5), max(1, r * .45)) for i, (a, b, r) in enumerate(P_)], VINE, z=4, tint=.12); q = c.done(line='14161a', check=.5, rough=.45, inner=1.5)
        g = np.random.default_rng(seed)
        for a, b, r in P_[2:-2:3]:
            for k in (-1, 1): X, Y = R(a + p.L + g.integers(-3, 4)), R(b + p.T + k * (r + 1)); q[Y - (k > 0):Y + 1 + (k < 0), X] = hexc('b8a888')
        return over(o, q)
    red = lambda o: mixed(o, (p.box(61, 62, 19, 18) | p.box(88, 62, 19, 18)) & (light(p.o) > 60), 'ff9a5a', .55)
    p.wind = lambda: [p.low(p.base(.2), 5), whip(p.low(p.base(.4), 9), [(20, 120, 6), (2, 60, 5), (-8, 14, 3.4), (4, -8, 2)])]
    p.attack = lambda: [whip(lean(red(p.base(.5)), -8), [(24, 120, 7), (0, 70, 6), (-30, 54, 4.4), (-50, 74, 2.4)]), whip(slide(lean(red(p.base(.6)), -14), -5), [(24, 126, 7), (-8, 112, 6), (-34, 128, 4.6), (-52, 146, 2.6)], 3), whip(slide(lean(p.low(red(p.base(.7)), 5), -10), -4), [(24, 130, 7), (-8, 126, 6), (-34, 140, 4.6), (-50, 150, 2.4)], 4), lean(p.base(.9), -4)]
    p.trick = lambda s: [p.low(p.base(.2), 8), slide(grow(p.base(.5), 6, *p.rows), 0, 0), p.low(p.base(.8), 2)]
    def ult(s): return [p.low(p.base(.1), 12), whip(whip(grow(red(p.base(.3)), 8, *p.rows), [(24, 130, 7), (0, 100, 6), (-24, 40, 5), (-34, -6, 3)]), [(144, 130, 7), (170, 96, 6), (190, 40, 5), (200, 0, 3)], 5), whip(whip(red(p.base(.5)), [(24, 130, 7), (-4, 90, 6), (-36, 60, 5), (-52, 20, 3)]), [(144, 130, 7), (174, 90, 6), (204, 60, 5), (214, 24, 3)], 5), p.low(p.base(.8), 4)]
    F, A = p.acts(ult=ult); return p, F, A, W // 2

# ---- the pond man
@boss
def pond_man():
    o = big_('pond-man'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; r, g, b = (o[..., i].astype(int) for i in range(3)); L = light(o); water = (o[..., 3] > 0) & (b > r + 14) & (y > 88); top = lambda s: s.box(-4, -40, W + 8, 40 + 116) & ~s.box(-4, 84, 14, 60)
    def pond(q, ph):
        """Rings going out on it, in dots."""
        a = np.zeros(q.shape[:2], bool); a[p.T:p.T + H, p.L:p.L + W] = water; Y, X = np.mgrid[0:q.shape[0], 0:q.shape[1]]; d = np.hypot((X - p.L - 91) / 1.9, (Y - p.T - 122)); q = q.copy(); m = a & (((d / 11 - ph) % 1) < .16) & ((X + Y) % 2 == 0) & (d > 16); q[m] = hexc('4c8c88'); m = a & (((d / 11 - ph) % 1) < .06) & (d > 16); q[m] = hexc('8cc4b0'); return q
    def parts(s, o, ph):
        o = wave(o, s.box(-4, 8, 34, 84) & (light(s.o) < 40), 1.2, 60, ph, s.T + 90, s.T + 10); o = wave(o, s.box(150, -4, 36, 94) & (light(s.o) < 40), 1.2, 60, ph + .3, s.T + 90, s.T); return pond(o, ph)
    p = Boss(o, [(48, 19, 23, 12, '4a6a44'), (113, 19, 24, 12, '4a6a44')], (58, 84), parts=parts, breath=3); body = lambda q, n: over(p.low(q, n), part(q, p.box(-4, 96, W + 8, 60))) # the water doesn't breathe
    def tongue(o, *pts):
        c = Clay(o.shape[1], o.shape[0], 3); c.limb([(a + p.L, b + p.T, r) for a, b, r in curve(pts)], ('5c1a30', '9c3448', 'c85868', 'e88884')); return over(o, c.done(line='3a1020', check=.25, rough=.04))
    def gape(o, n): o = grow(o, n, p.T + 50, p.T + 56); H2 = o.shape[0]; yy, xx = np.mgrid[0:H2, 0:o.shape[1]]; m = (np.abs(xx - p.L - 91) < 44 - np.abs(yy - p.T - 53 + n * .5) * 1.2) & (np.abs(yy - p.T - 54 + n * .5) < n * .62 + 1) & (o[..., 3] > 0); o[m] = hexc('2a0e18'); m2 = m & (yy > p.T + 54); o[m2] = hexc('7c2438'); return o
    p.wind = lambda: [p.low(p.base(.2), 6), p.low(p.base(.4), 11)]
    p.attack = lambda: [tongue(gape(p.base(.5), 14), (88, 56, 6), (40, 62, 5), (0, 78, 5), (-40, 74, 7)), tongue(gape(p.base(.6), 16), (88, 56, 6), (40, 66, 5), (0, 88, 5), (-50, 86, 8)), tongue(gape(p.base(.7), 12), (88, 58, 6), (52, 70, 6), (24, 66, 7)), p.low(p.base(.9), 3)]
    p.trick = lambda s: [p.low(p.base(.1, True), 6), grow(p.base(.5, True), 9, p.T + 58, p.T + 84), grow(p.base(.8), 5, p.T + 58, p.T + 84)]
    def sink(n, ph):
        q = p.base(ph, True); up = p.box(-4, -40, W + 8, 40 + 100) ; bd = part(q, up); bd = slide(bd, 0, n); bd[p.T + 104:] = 0; w = part(q, ~up); Y, X = np.mgrid[0:q.shape[0], 0:q.shape[1]]; hole = (np.hypot((X - p.L - 91) / 84., (Y - p.T - 112) / 15.) < 1) & (w[..., 3] == 0); w[hole] = hexc('1c3a40'); w[hole & ((X // 3 + Y) % 5 == 0)] = hexc('2c5458'); return pond(over(over(np.zeros_like(q), bd), w) if n < 90 else w, ph)
    F, A = p.acts(fall=[p.low(p.base(.3, True), 8), sink(28, .2), sink(64, .5), sink(98, .8)]); return p, F, A, W // 2

# ---- the bookwyrm
@boss
def bookwyrm():
    o = big_('bookwyrm'); H, W = o.shape[:2]; head = lambda s: s.poly((28, 2), (92, -4), (140, 20), (142, 56), (106, 74), (100, 50), (92, 36), (74, 74), (36, 76), (34, 50)); tail = lambda s: s.poly((-2, 48), (34, 48), (36, 106), (6, 112)); jaw = lambda s: s.poly((36, 78), (36, 54), (48, 42), (68, 40), (88, 26), (92, 36), (76, 62), (60, 76))
    def pose(s, ph, h=(0, 0, 0), j=0, t=None): q = bend(s.o, jaw(s), 0, 0, j, s.at(84, 32), 8) if j else s.o; q = bend(q, head(s), *h, s.at(112, 66), 34) if any(h) else q; return bend(q, tail(s), R(1.5 * sin(ph)), 0, 5 * sin(ph) if t is None else t, s.at(26, 108), 26)
    def parts(s, o, ph): return pose(s, ph, (0, R(1.4 * sin(ph)), 2 * sin(ph)), 3 - 3 * cos(ph))
    p = Boss(o, [(61, 9, 10, 8, '8c8c80')], (100, 150), parts=parts, breath=0)
    def pages(o, ph, n=9, far=70):
        g = np.random.default_rng(4); o = o.copy()
        for i in range(n):
            u = (ph + i / n) % 1; a = 2.2 + i * 2.4; X, Y = R(p.L + 96 + np.cos(a) * far * (.3 + u) - 60 * u), R(p.T + 80 - u * 70 + np.sin(a + u * 6) * 14); w, h = (7, 5) if (i + int(u * 4)) % 2 else (4, 6)
            if 1 < X < o.shape[1] - 9 and 1 < Y < o.shape[0] - 9: o[Y - 1:Y + h + 1, X - 1:X + w + 1] = hexc('2a2430'); o[Y:Y + h, X:X + w] = hexc('e8dcb8'); o[Y + 1:Y + h:2, X + 1:X + w - 1] = hexc('a89c80')
        return o
    p.wind = lambda: [pose(p, .2, (8, -2, 8), 4, 8), pose(p, .4, (13, -4, 12), 8, 6)]
    p.attack = lambda: [pose(p, .5, (-14, 4, -10), 16, -8), slide(pose(p, .6, (-30, 18, -20), 12, -12), -8), slide(pose(p, .7, (-30, 20, -20), -16, -12), -8), pose(p, .9, (-8, 4, -6), 0)]
    p.trick = lambda s: [pages(pose(p, .2, (0, 6, 0), -8), .1, 5, 40), pages(pose(p, .5, (5, -9, 8), 12, 2), .3, 9, 60), pages(pose(p, .8, (2, -4, 4), 6), .5, 9, 70)]
    p.hurt = lambda: [slide(pose(p, .3, (10, 4, 16), 8, 16), 4), slide(pose(p, .5, (4, 2, 8), 2, 6), 2)]
    def fall(s): q = pose(p, .3, (6, 10, 16), 10, 20); return [q, pages(drop(pose(p, .3, (-10, 30, -26), 6, 10), 20, p.T + 40, p.T + 150), .2), pages(drop(pose(p, .3, (-20, 40, -34), 0, 0), 62, p.T + 30, p.T + 160), .4), pages(dust(drop(pose(p, .3, (-20, 40, -34), 0, 0), 104, p.T + 20, p.T + 164), p.T + H - 1, p.L, p.L + W, .5), .7)]
    F, A = p.acts(ult=lambda s: [pages(pose(p, .1, (10, 2, 12), 4), .1, 8, 50), pages(pose(p, .3, (4, -12, 8), 18), .3, 16, 80), pages(pose(p, .5, (-10, -6, -4), 18), .55, 16, 90), pages(pose(p, .8, (-4, 0, -2), 6), .8, 14, 90)], fall=fall); return p, F, A, 78

# ---- the wardens: dark, bluish, blue where they're running and red where they look at you
STEELB = ('10131e', '1a2130', '263044', '36445c', '4c5e78', '6c8098', '9cb0c0')
def steel(o, red=None, blue=None):
    q = tones(o, *STEELB); L = light(o); H, W = o.shape[:2]
    for m, ink, lo in ((red, ('3a0c14', '7c1420', 'c81c24', 'ff3c30', 'ff9a70', 'ffe8c0'), 0), (blue, ('0c2444', '144c8c', '1c7cd0', '3cb4f8', '9ce8ff', 'f0ffff'), 0)):
        if m is None: continue
        m = m & (o[..., 3] > 0)
        if not m.any(): continue
        a, z = np.percentile(L[m], [4, 96]); t = np.clip((L - a) / max(8, z - a) * len(ink), 0, len(ink) - 1).astype(int)
        for i, c in enumerate(ink): q[m & (t == i)] = hexc(c)
    return q
def running(o, blue, red, ph, on_=1.):
    """The blue goes up and down like breathing. The red only ever gets brighter."""
    o = mixed(o, blue, '0e2a50', (.55 - .55 * cos(ph + .5)) * .7 if on_ else .8); o = mixed(o, blue & (light(o) > 60), 'd8fbff', .3 + .3 * sin(ph)); return mixed(o, red, 'ff5030' if on_ else '2a1018', .16 + .16 * sin(2 * ph) if on_ else .8)
def warden(k, size=3.6):
    was = LL.ground; bare_of('25'); o = redot('25', FB[k][1], size=size, k=44); return trim(alone(o))
def zap(o, x, y, n, seed, far=16):
    g = np.random.default_rng(seed); o = o.copy(); H, W = o.shape[:2]
    for _ in range(n):
        a = g.random() * 6.3; X, Y = x, y
        for i in range(far):
            X += np.cos(a) + g.choice((-1, 0, 1)) * .8; Y += np.sin(a) + g.choice((-1, 0, 1)) * .8; u, v = R(X), R(Y)
            if 0 <= u < W and 0 <= v < H: o[v, u] = hexc('f0ffff' if i % 3 else '5cc8ff')
    return o
def wreckage(p, o, u, W, H): return zap(dust(drop(o, R(H * .62 * u), p.T + 2, p.T + H - 4), p.T + H - 1, p.L, p.L + W, u, ('4c5e78', '8a8494'), 10, 26, 7), p.L + W * .5, p.T + H * (1 - .4 * (1 - u)) - 10, 3, R(u * 9))
@boss
def doorkeeper():
    q = 4 / 3.6; o = warden('spear'); H, W = o.shape[:2]; k = lambda *a: [(x * q, y * q) for x, y in a]; PP = lambda *a: poly(o.shape, *[(R(x), R(y)) for x, y in k(*a)]); red = PP((49, 21), (60, 21), (60, 28), (49, 28)); blue = PP((52, 41), (66, 41), (66, 53), (52, 53)) & (np.hypot(np.mgrid[0:H, 0:W][1] - 59 * q, np.mgrid[0:H, 0:W][0] - 47 * q) < 6.5); blue |= PP((74, 62), (82, 62), (82, 68), (74, 68)); s_ = steel(o, red, blue); y, x = np.mgrid[0:H, 0:W]; d = np.hypot(x - 59 * q, y - 47 * q); s_[(d < 7.6) & (d >= 6)] = hexc('10131e'); s_[d < 6] = hexc('1c7cd0'); s_[d < 4] = hexc('3cb4f8'); s_[(d < 2.6)] = hexc('d8fbff'); blue |= d < 6
    spear = lambda s: s.poly(*k((-2, 92), (-2, 66), (24, 62), (50, 46), (92, 36), (112, 28), (112, 42), (92, 50), (58, 66), (30, 80))); keep = [red, blue]
    def pose(s, ph, sp=(0, 0, 0), on_=1): M = [pad(np.repeat(m[..., None].astype(np.uint8), 4, 2), s.L, s.T, s.Rt)[..., 0] > 0 for m in keep]; q2 = running(s.o, M[1], M[0], ph, on_); return shaft(slide_two(q2, spear(s) & (np.mgrid[0:q2.shape[0], 0:q2.shape[1]][1] < s.L + 46 * q), *sp, s.at(62 * q, 58 * q)), s, sp[0]) if any(sp) else q2
    def shaft(o, s, dx):
        if dx >= 0: return o
        c = Clay(o.shape[1], o.shape[0], 2); a, b = s.at(50 * q, 60 * q); u, v = s.at(33 * q, 69 * q); c.limb([(a, b, 2.6), (u + dx, v + 2, 2.6)], STEELB, tint=-.12); return over(o, c.done(line='10131e', check=.2))
    p = Boss(s_, [], (R(H * .55), R(H * .8)), parts=lambda s, o, ph: pose(s, ph), breath=1)
    p.wind = lambda: [lean(pose(p, .2, (12, -2, 0)), 3), lean(p.low(pose(p, .4, (22, -4, 0)), 3), 7)]
    p.attack = lambda: [slide(lean(pose(p, .5, (-10, 0, 0)), -4), -4), slide(lean(p.low(pose(p, .6, (-30, 2, 0)), 3), -9), -10), slide(lean(p.low(pose(p, .7, (-26, 2, 0)), 3), -8), -9), lean(pose(p, .9, (-6, 0, 0)), -3)]
    p.hurt = lambda: [zap(slide(lean(p.low(pose(p, .3), 2), 8), 4), p.L + 60, p.T + 40, 4, 2), lean(pose(p, .5), 4)]
    p.fallen = lambda s: [zap(lean(pose(p, .3, on_=0), 6), p.L + 60, p.T + 40, 5, 3), *[wreckage(p, lean(pose(p, .3, on_=0), 6), u, W, H) for u in (.4, .75, 1.)]]
    F, A = p.acts(); return p, F, A, R(66 * q)
def slide_two(o, m, dx, dy, d, at): return bend(o, m, dx, dy, d, at, 6) if False else over(heal(o, m & (o[..., 3] > 0)), slide(part(o, m), dx, dy))
@boss
def bellringer():
    q = 4 / 3.6; o = warden('rustcrab'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; o[(x < 12) & (y < 18)] = 0; o = o; red = np.hypot(x - 25 * q, y - 23 * q) < 6 * q; gr = np.hypot((x - 62 * q), y - 24 * q) < 6.4 * q; s_ = steel(o, red, gr); keep = [red, gr]
    band = (np.abs(y - 31 * q - 5 * q * ((x - 46 * q) / (28 * q)) ** 2 * -1) < 1.2) & (o[..., 3] > 0) & (y < 40 * q) & ~red & ~gr & (x > 34 * q); s_[band] = hexc('3cb4f8'); keep[1] = gr | band
    def pose(s, ph, swing=0, on_=1): M = [pad(np.repeat(m[..., None].astype(np.uint8), 4, 2), s.L, s.T, s.Rt)[..., 0] > 0 for m in keep]; r = running(s.o, M[1], M[0], ph, on_); dome = s.poly((-2, -4), (W, -4), (W, 33 * q), (70 * q, 33 * q), (24 * q, 38 * q), (14 * q, 30 * q)); return bend(r, dome, 0, 0, swing, s.at(47 * q, 36 * q), 8) if swing else r
    def legs(o, ph): return o
    def ring(o, r):
        """The note it makes, as you'd draw it."""
        Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]]; d = np.hypot((X - p.L - 46 * q), (Y - p.T - 18 * q) * 1.15); o = o.copy(); m = (np.abs(d - r) < 1.8) & ((X + Y) % 2 == 0) & (o[..., 3] == 0); o[m] = hexc('5cc8ff'); m = (np.abs(d - r + 7) < 1) & ((X + Y) % 2 == 0) & (o[..., 3] == 0); o[m] = hexc('d8fbff'); return o
    p = Boss(s_, [], (R(H * .6), R(H * .92)), parts=lambda s, o, ph: pose(s, ph, 1.4 * sin(ph)), breath=2)
    p.wind = lambda: [p.low(pose(p, .2, 10), 3), p.low(pose(p, .4, 17), 5)]
    p.attack = lambda: [ring(slide(pose(p, .5, -14), -4, -8), 46), ring(slide(p.low(pose(p, .6, -17), 5), -8), 56), ring(slide(p.low(pose(p, .7, 8), 3), -6), 66), pose(p, .9, -4)]
    p.trick = lambda s: [ring(pose(p, .2, 9), 42), ring(pose(p, .5, -9), 52), ring(pose(p, .8, 5), 62)]
    p.hurt = lambda: [zap(slide(p.low(pose(p, .3, 13), 4), 5), p.L + 46, p.T + 20, 4, 2), slide(pose(p, .5, 5), 2)]
    p.fallen = lambda s: [zap(pose(p, .3, 12, 0), p.L + 50, p.T + 20, 5, 3), *[wreckage(p, pose(p, .3, 10, 0), u, W, H) for u in (.4, .7, .9)]]
    F, A = p.acts(); return p, F, A, R(46 * q)
@boss
def lamplighter():
    q = 4 / 3.6; o = warden('eyeball'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; o[(x > 72 * q) & (y > 18 * q)] = 0; o[(x > 25 * q) & (x < 37 * q) & (y < 13 * q)] = 0; o = o.copy(); X, Y = 7 * q, 33.5 * q; wh = np.hypot((x - 9 * q) / 1., (y - 32.5 * q) / 1.) < 9.5 * q; s_ = steel(o); L = light(o); m = wh & (L > 70); s_[m] = hexc('7c94ac'); s_[m & ((x + y) % 2 == 0) & (x > 12 * q)] = hexc('5c7088'); d = np.hypot((x - X), (y - Y)); s_[(d < 6.4) & (o[..., 3] > 0)] = hexc('7c1420'); s_[(d < 5.2) & (o[..., 3] > 0)] = hexc('ff3c30'); s_[(d < 2.6)] = hexc('fff0c8'); red = d < 6.4; ringm = np.hypot(x - 34.5 * q, y - 34 * q) < 4.4 * q; knob = np.hypot(x - 20 * q, y - 6.5 * q) < 3.6 * q; rs = steel(o, None, ringm | knob); s_[ringm | knob] = rs[ringm | knob]; keep = [red, (ringm | knob) & (o[..., 3] > 0)]; wing = lambda s: s.poly((36 * q, -4), (84 * q, -4), (84 * q, 34 * q), (52 * q, 32 * q), (33 * q, 20 * q)); far_ = trim(part(s_, poly(o.shape, (R(36 * q), -1), (R(84 * q), -1), (R(84 * q), R(34 * q)), (R(52 * q), R(32 * q)), (R(33 * q), R(20 * q))) & (x > 33 * q)))[:, ::-1]; far_ = lit(far_, far_[..., 3] > 0, .7)
    def pose(s, ph, flap=0, beam=0, on_=1):
        M = [pad(np.repeat(m[..., None].astype(np.uint8), 4, 2), s.L, s.T, s.Rt)[..., 0] > 0 for m in keep]; r = running(s.o, M[1], M[0], ph, on_); r = bend(r, wing(s), 0, 0, flap, s.at(38 * q, 14 * q), 8); b = np.zeros_like(r); fx, fy = s.at(14 * q - far_.shape[1] + 4, 2); fx, fy = R(fx), R(fy); b[fy:fy + far_.shape[0], fx:fx + far_.shape[1]] = far_; b = turn(b, -flap, fx + far_.shape[1], fy + 12) if flap else b; r = over(b, r)
        if beam:
            Y_, X_ = np.mgrid[0:r.shape[0], 0:r.shape[1]]; ex, ey = s.at(X, Y); u = (ex - X_) / max(1, ex); w = 3 + (ex - X_) * .34; bb = (np.tile(BAYER, (r.shape[0] // 4 + 1, r.shape[1] // 4 + 1))[:r.shape[0], :r.shape[1]] + .5) / 16; v = beam * (1.1 - .7 * u) * (1 - np.abs(Y_ - ey - (ex - X_) * .16) / w); m = (X_ < ex - 4) & (v > bb) & (r[..., 3] == 0); r = r.copy(); r[m] = hexc('ff8a50'); m &= v > bb + .35; r[m] = hexc('ffe8b0')
        return r
    p = Boss(s_, [], parts=lambda s, o, ph: pose(s, ph, 14 * sin(ph)), breath=0, room=(70, 66, 56)); up = 34; hang = lambda o, d=0: slide(o, 0, -up + d); p.T = p.T; p.idle = lambda n=8: [hang(p.base(i / 8), -4 * sin(i / 8 + .25)) for i in range(8)]
    Boss_room = None
    p.wind = lambda: [hang(turn(pose(p, .2, 18), 8, *p.at(22 * q, 34 * q)), -2), hang(turn(pose(p, .4, 24, .35), 14, *p.at(22 * q, 34 * q)), -4)]
    p.attack = lambda: [hang(turn(pose(p, .5, -14, .9), -8, *p.at(22 * q, 34 * q)), 6), hang(slide(turn(pose(p, .6, -18, 1.1), -12, *p.at(22 * q, 34 * q)), -5), 10), hang(slide(turn(pose(p, .7, -10, .7), -8, *p.at(22 * q, 34 * q)), -4), 8), hang(pose(p, .9, 0, .2), 2)]
    p.trick = lambda s: [hang(pose(p, .2, 20, .3), 2), hang(pose(p, .5, -20, .8), -6), hang(pose(p, .8, 10, .4), -2)]
    p.hurt = lambda: [zap(hang(slide(turn(pose(p, .3, -20), 20, *p.at(22 * q, 34 * q)), 6), 4), p.L + 24, p.T + 8, 4, 2), hang(slide(turn(pose(p, .5, 10), 8, *p.at(22 * q, 34 * q)), 3))]
    p.fallen = lambda s: [zap(hang(turn(pose(p, .3, 22, 0, 0), 30, *p.at(22 * q, 34 * q)), 6), p.L + 24, p.T + 8, 5, 3), hang(turn(pose(p, .3, 26, 0, 0), 64, *p.at(22 * q, 34 * q)), 22), dust(turn(pose(p, .3, 20, 0, 0), 88, *p.at(22 * q, 34 * q)), p.T + H - 1, p.L, p.L + W, .3), zap(dust(p.low(turn(pose(p, .3, 20, 0, 0), 88, *p.at(22 * q, 34 * q)), 8), p.T + H - 1, p.L, p.L + W, .7), p.L + 24, p.T + 40, 3, 5)]
    F, A = p.acts(); return p, F, A, R(22 * q)
@boss
def sweeper():
    q = 4 / 3.6; o = warden('toy'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; o[poly(o.shape, *[(R(a * q), R(b * q)) for a, b in ((-1, 60), (19, 56), (29, 62), (30, 70), (32, 76), (29, 84), (-1, 90))])] = 0; o[(x < 10 * q) & (y < 52 * q)] = 0; red = np.hypot(x - 37 * q, y - 26 * q) < 5.6 * q; blue = (np.hypot(x - 54.5 * q, y - 25.5 * q) < 4 * q) | (np.abs(x - 37.5 * q) < 4 * q) & ((np.abs(y - 44.5 * q) < 4.4 * q) | (np.abs(y - 56 * q) < 3 * q)); o = tidy(o); s_ = steel(o, red, blue); keep = [red, blue & (o[..., 3] > 0)]; key_ = lambda s: s.poly(*[(a * q, b * q) for a, b in ((64, 36), (74, 20), (92, 20), (92, 52), (72, 48), (66, 44))])
    def broom(o, x0, y0, x1, y1):
        """From his hand to the floor."""
        c = Clay(o.shape[1], o.shape[0], 4); d = np.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / d, (y1 - y0) / d; c.limb([(x0 - ux * 26, y0 - uy * 26, 1.7), (x1, y1, 1.7)], BARK); g = np.random.default_rng(2)
        for i in range(11): v = (i - 5) / 5; ex, ey = x1 + ux * 17 - uy * v * 11, y1 + uy * 17 + ux * v * 11; c.limb([(x1 - uy * v * 4, y1 + ux * v * 4, 1.8), (ex, ey, 1.5 + g.random() * .7)], ('2a1c14', '5c4020', '8c6c30', 'b89848', 'd8c070'), z=2 + g.random(), tint=(g.random() - .5) * .2)
        c.limb([(x1 - uy * 5 + ux, y1 + ux * 5 + uy, 2), (x1 + uy * 5 + ux, y1 - ux * 5 + uy, 2)], STEELB, z=6); r = c.done(check=.3, rough=.1); f = Clay(o.shape[1], o.shape[0], 4); f.ball(x0, y0, 4.4, 4, STEELB, z=9); return over(over(o, r), f.done())
    def pose(s, ph, b=(-10, 74), h=(26, 62), on_=1): M = [pad(np.repeat(m[..., None].astype(np.uint8), 4, 2), s.L, s.T, s.Rt)[..., 0] > 0 for m in keep]; r = running(s.o, M[1], M[0], ph, on_); r = wave(r, key_(s), 2.2, 40, ph, s.L + 66 * q, s.L + 84 * q, up=True) if on_ else r; return broom(r, *s.at(h[0] * q, h[1] * q), *s.at(b[0] * q, b[1] * q))
    p = Boss(s_, [], (R(H * .6), R(H * .9)), parts=lambda s, o, ph: pose(s, ph, (-8 + 3 * sin(ph), 70)), breath=1)
    p.wind = lambda: [lean(pose(p, .2, (8, 40), (26, 58)), 3), lean(pose(p, .4, (34, 4), (24, 40)), 7)]
    p.attack = lambda: [slide(lean(pose(p, .5, (-10, 16), (20, 44)), -4), -4), dust(slide(lean(p.low(pose(p, .6, (-16, 70), (20, 58)), 3), -8), -8), p.T + H - 1, p.L - 40, p.L + 20, .2), dust(slide(lean(p.low(pose(p, .7, (-22, 66), (18, 56)), 2), -6), -7), p.T + H - 1, p.L - 48, p.L + 10, .5, n=12, up=24), lean(pose(p, .9), -2)]
    p.trick = lambda s: [dust(pose(p, .2, (0, 72)), p.T + H - 1, p.L - 30, p.L + 30, .1, n=12), dust(pose(p, .5, (-22, 70)), p.T + H - 1, p.L - 44, p.L + 30, .4, n=14, up=30), dust(pose(p, .8, (-6, 72)), p.T + H - 1, p.L - 50, p.L + 40, .7, n=14, up=36)]
    p.hurt = lambda: [zap(slide(lean(p.low(pose(p, .3), 2), 8), 4), p.L + 48, p.T + 30, 4, 2), lean(pose(p, .5), 4)]
    p.fallen = lambda s: [zap(lean(pose(p, .3, on_=0), 6), p.L + 48, p.T + 30, 5, 3), *[wreckage(p, lean(pose(p, .3, on_=0), 6), u, W, H) for u in (.4, .75, 1.)]]
    F, A = p.acts(); return p, F, A, R(46 * q)

# ---- the first warden, and what's left of it
FW = dict(eye=(73, 50, 15.5), clock=(72, 97, 21.5))
_fw = {}
def first():
    if not _fw:
        o = big_('firstwarden'); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; ex, ey, er = FW['eye']; cx, cy, cr = FW['clock']; red = np.hypot(x - ex, y - ey) < 12.5; blue = np.hypot(x - cx, y - cy) < cr - .5; s_ = steel(o, red, blue); d = np.hypot(x - ex, y - ey); s_[d < 4] = hexc('fff4d8')
        hands = blue & (light(o) < 62) & (np.hypot(x - cx, y - cy) < 17); s_[hands] = hexc('0c1c3c'); seams = (o[..., 3] > 0) & (np.abs(y - 60.5) < 1.2) & (np.abs(x - 73) > 17) & (x > 38) & (x < 114); s_[seams] = hexc('1c7cd0'); _fw.update(o=trim(s_), red=red, blue=(blue & ~hands) | seams, H=H, W=W)
    return _fw
def cracks(o, p, n, seed, col='16121c', span=(.25, .8)):
    g = np.random.default_rng(seed); o = o.copy(); on_ = o[..., 3] > 0; H, W = o.shape[:2]
    for i in range(n):
        x, y = p.L + p.w * (.25 + .5 * g.random()), p.T + p.h * (span[0] + (span[1] - span[0]) * g.random()); a = g.random() * 6.3
        for _ in range(22):
            X, Y = R(x), R(y)
            if 0 <= X < W and 0 <= Y < H and on_[Y, X]: o[Y, X] = hexc(col)
            x += np.cos(a) + g.choice((-1, 0, 1)) * .7; y += np.sin(a) + g.choice((-1, 0, 1)) * .7
    return o
def shell():
    """Once it's come down: what's behind him, and what he climbs over."""
    w = first(); o = w['o']; H, W = w['H'], w['W']; pw = W + 90; ph = 74; X0 = 45; base = ph - 1; back = np.zeros((ph, pw, 4), np.uint8); front = back.copy(); y, x = np.mgrid[0:ph, 0:pw]; cx = pw // 2
    jag = lambda y0, seed: y0 + (noise(1, pw, 9, seed)[0] * 22 - 11).astype(int) + (noise(1, pw, 4, seed + 1)[0] * 6).astype(int)
    lit_ = o.copy(); body_ = lit_[58:58 + 84, 34:120]; bw = body_.shape[1]; bx0 = cx - bw // 2; bh = body_.shape[0]
    top_b = jag(16, 3); m = np.hypot((x - cx) / 46., (y - base + 4) / 62.) < 1; m &= (y >= top_b[None]); inside = m; b = (np.tile(BAYER, (ph // 4 + 1, pw // 4 + 1))[:ph, :pw] + .5) / 16; back[inside] = hexc('10131e'); back[inside & (((y - 10) / 60) > b)] = hexc('1a2130'); e = inside & ~nd.binary_erosion(inside, iterations=3); back[e] = hexc('36445c'); e2 = inside & ~nd.binary_erosion(inside); back[e2] = hexc('0a0c14')
    for i, (a, l) in enumerate(((-24, 20), (-6, 34), (13, 26), (27, 18))): back = limb_(back, [(cx + a, base - 20, 1.6), (cx + a * .9, base - 20 - l * .6, 1.4), (cx + a * .8 + (i % 2 * 8 - 4), base - 22 - l, 1.1)], ('10131e', '263044', '4c5e78', '9cb0c0')); back = zap(back, cx + a * .8, base - 24 - l, 1, i + 3, 6)
    f = np.zeros_like(front); src = o[88:88 + 57, 34:120]; f[ph - 57 + 6:ph, bx0:bx0 + 86] = src[:51]; edge_ = jag(ph - 40, 7); keep = (y >= edge_[None]) & (np.hypot((x - cx) / 48., (y - base + 6) / 46.) < 1.); f[~keep] = 0; r = keep & (f[..., 3] > 0); e = r & ~nd.binary_erosion(r, iterations=2); f[e & (y < ph - 12)] = hexc('6c8098'); e = r & ~nd.binary_erosion(r); f[e] = hexc('10131e'); f = dull(f); front = f
    dome = trim(part(o, (np.mgrid[0:H, 0:W][0] < 60) & (np.mgrid[0:H, 0:W][1] > 36) & (np.mgrid[0:H, 0:W][1] < 118))); dome = dull(dome, 1); q = np.zeros((130, 130, 4), np.uint8); q[30:30 + dome.shape[0], 24:24 + dome.shape[1]] = dome; q = trim(tidy(turn(q, -104, 65, 65))); hh, ww = q.shape[:2]; x0 = 2; y0 = ph - hh + 8; q = q[:ph - y0]; m = q[..., 3] > 0; front[y0:, x0:x0 + ww][m] = q[m]
    arm = trim(part(o, poly((H, W), (116, 92), (132, 92), (158, 112), (158, 152), (116, 152)))); arm = dull(arm); q = np.zeros((90, 90, 4), np.uint8); q[14:14 + arm.shape[0], 20:20 + arm.shape[1]] = arm; q = trim(tidy(turn(q, 78, 45, 45))); hh, ww = q.shape[:2]; m = q[..., 3] > 0; front[ph - hh:, pw - ww - 2:pw - 2][m] = q[m]
    g = np.random.default_rng(6)
    for i in range(16): a, b_ = g.integers(4, pw - 8), base - g.integers(0, 4); c = Clay(pw, ph, i); c.ball(a, b_, 1.6 + g.random() * 2.4, 1.4 + g.random() * 1.6, STEELB, z=2); front = over(front, c.done())
    return back, front, cx, base
def dull(o, eye=0):
    q = o.copy(); b = (o[..., 2].astype(int) > o[..., 0].astype(int) + 60); r = o[..., 0].astype(int) > o[..., 2].astype(int) + 40; L = light(o); q[b & (o[..., 3] > 0)] = hexc('1a2c48'); q[(b | (L > 82)) & (L > 70) & (o[..., 3] > 0)] = hexc('2c4a70'); q[r & (o[..., 3] > 0)] = hexc('2a1018'); return q
def limb_(o, pts, ink, z=0):
    c = Clay(o.shape[1], o.shape[0], 2); c.limb(pts, ink, z=z); return over(o, c.done(line=ink[0], check=.2, rough=.05))
@boss
def firstwarden():
    w = first(); o, H, W = w['o'], w['H'], w['W']; L_, T_, R_ = 76, 40, 76; M = [np.pad(m, ((T_, 0), (L_, R_))) for m in (w['red'], w['blue'])]; la = lambda s: s.poly((-3, 100), (29, 100), (31, 118), (35, 126), (35, 133), (40, 135), (40, 141), (30, 146), (30, 154), (-3, 154)); ra = lambda s: s.poly((128, 100), (125, 118), (122, 124), (125, 129), (125, 133), (118, 135), (118, 141), (127, 146), (127, 154), (163, 154), (163, 100)); cl = lambda s: s.poly((13, 88), (26, 82), (28, 101), (13, 101)); cr = lambda s: s.poly((133, 86), (138, 84), (149, 90), (151, 101), (137, 101)); dome = lambda s: s.poly((34, -4), (120, -4), (118, 59), (34, 59))
    def pose(s, ph, l=(0, 0, 0), r=(0, 0, 0), h=(0, 0), on_=1):
        q = running(s.o, M[1], M[0], ph, on_)
        for m, c_, (dx, dy, d), at, a, e in ((la(s), cl(s), l, (24, 82), (24, 86), (20, 103)), (ra(s), cr(s), r, (133, 84), (135, 86), (145, 104))):
            if d or dx or dy:
                a_ = part(q, m); a_ = turn(a_, d, *s.at(*at)) if d else a_; t = np.radians(d); u, v = e[0] - at[0], e[1] - at[1]; e = (at[0] + u * cos_(t) - v * sin_(t) + dx, at[1] + u * sin_(t) + v * cos_(t) + dy); q = whole(part(q, ~(m | c_))); q = over(over(q, coil(q, s.at(*a), s.at(*e))), slide(a_, dx, dy))
        if any(h): d_ = part(q, dome(s)); q = part(q, ~dome(s)); X, Y = R(s.at(52, 50)[0]), R(s.at(52, 50)[1]); nk = q[Y - 6:Y + 12, X:X + 42]; e_ = nk[..., 3] == 0; nk[e_] = hexc('10131e'); yy, xx = np.mgrid[0:18, 0:42]; nk[e_ & (yy % 4 == 0)] = hexc('1c7cd0'); nk[e_ & (yy % 4 == 1) & (xx % 2 == 0)] = hexc('144c8c'); q = over(q, slide(d_, *h))
        return smoke(q, *s.at(106, 22), ph, ('6c8098', '36445c'), 3, 30, 7, 9) if on_ else q
    p = Boss(o, [], (118, 150), parts=lambda s, o_, ph: pose(s, ph, (0, R(1.4 * sin(ph)), 2 * sin(ph)), (0, R(1.4 * sin(ph + .5)), -2 * sin(ph)), (0, R(.8 * sin(ph + .25)))), breath=2, room=(L_, T_, R_))
    p.wind = lambda: [lean(pose(p, .2, (4, -6, 30)), 4), lean(p.low(pose(p, .4, (8, -14, 58), (0, 0, -8)), 3), 8)]
    p.attack = lambda: [slide(lean(pose(p, .5, (-8, -20, 84)), -5), -6, -3), dust(slide(lean(p.low(pose(p, .6, (-16, 0, 30)), 6), -12), -12), p.T + H - 1, p.L - 40, p.L + 40, .2, n=12), dust(slide(lean(p.low(pose(p, .7, (-14, 4, 24)), 7), -10), -10), p.T + H - 1, p.L - 50, p.L + 50, .5, n=14, up=26), lean(pose(p, .9, (-4, 0, 6)), -3)]
    p.trick = lambda s: [pose(p, .2, (0, 0, 14), (0, 0, -14), (0, -3)), pose(p, .5, (0, -4, 34), (0, -4, -34), (0, -7)), pose(p, .8, (0, 0, 14), (0, 0, -14), (0, -2))]
    p.hurt = lambda: [zap(slide(lean(p.low(pose(p, .3, (4, 0, 10), (4, 0, -14), (3, -3)), 3), 8), 5), p.L + 72, p.T + 60, 6, 2, 22), lean(pose(p, .5, (0, 0, 4), (0, 0, -6)), 3)]
    def beam(o, v, y1):
        Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]]; ex, ey = p.at(*FW['eye'][:2]); u = (ex - X) / ex; w_ = 5 + (ex - X) * .12; b = (np.tile(BAYER, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]] + .5) / 16; d = np.abs(Y - ey - (ex - X) * y1) / w_; m = (X < ex - 6) & (v * (1.3 - d) > b); q = o.copy(); q[m] = hexc('ff5030'); q[m & (d < .55)] = hexc('ffb070'); q[m & (d < .25)] = hexc('fff4d8'); return q
    ult = lambda s: [mixed(pose(p, .1, h=(0, -4)), M[0], 'ffffff', .4), beam(pose(p, .3, (0, 0, 14), (0, 0, -14), (0, -7)), 1.1, .16), beam(pose(p, .5, (0, 0, 18), (0, 0, -18), (0, -7)), 1.3, .3), beam(pose(p, .8, (0, 0, 8), (0, 0, -8), (0, -3)), .5, .36)]
    def fall(s):
        bk, ft, cx, base = shell(); wk = over(bk, ft); H2, W2 = p.o.shape[:2]; big = np.zeros((H2, W2, 4), np.uint8); Y0 = p.T + H - bk.shape[0]; X0 = p.L + 73 - cx; X0 = max(0, X0); ww = min(W2 - X0, wk.shape[1]); big[Y0:, X0:X0 + ww] = wk[:, :ww]; out = []; dm = part(p.o, dome(p)); rest = part(p.o, ~dome(p)); dd = np.stack([dull(dm), dull(rest)]); g = np.random.default_rng(1)
        for i in range(14):
            u = i / 13; jit = (-2, 2, -1, 2, -2, 1)[i % 6] if i < 7 else 0
            if i < 4: q = cracks(zap(slide(pose(p, .3 + i * .3, h=(0, 0)), jit), p.L + 72, p.T + 60 + i * 14, 3 + i, i, 24), p, 3 + i * 3, 4, '5cc8ff' if i > 1 else '16121c')
            elif i < 8: # its head goes
                k = i - 3; d = turn(dd[0], -22 * k, *p.at(60, 50)); d = slide(d, -13 * k, -9 * k + 5 * k * k); q = over(cracks(slide(dd[1], jit // 2), p, 14, 4, '5cc8ff' if i % 2 else '16121c'), d); q = zap(q, p.L + 72, p.T + 62, 5, i, 26); q = smoke(q, p.L + 72, p.T + 60, k / 4, ('6c8098', '36445c'), 5, 40, 12, 3)
            else:
                k = (i - 7) / 6; q = drop(cracks(dd[1], p, 14, 4), R(H * .5 * k), p.T + 60, p.T + H - 6); v = screen(big, np.clip(k * 1.3 - .2, 0, 1)); q = over(screen(q, np.clip(1.25 - k * 1.2, 0, 1)), v); q = dust(q, p.T + H - 1, p.L - 40, p.L + W + 40, k, ('8a8494', '4c5e78', 'b8b0a4'), 26, 50, 12)
            q[p.T + H:] = 0; out.append(q)
        out[-1] = big; return out
    F, A = p.acts(ult=ult, fall=fall); A['fall'] += [10]; return p, F, A, 73
@boss
def wreck():
    b, f, cx, base = shell(); H, W = b.shape[:2]; p = Boss(b, room=(0, 0, 0)); F = [over(b, f), b, f]; return p, F, {'idle': [0, 1], 'back': [1, 1], 'front': [2, 1]}, cx

# ---- the wizard
GL = dict(lunge=bx(26, 270, 617, 712), cross=bx(600, 214, 872, 714), cast=bx(878, 158, 1178, 714), laugh=bx(1164, 238, 1484, 714))
def gloams():
    P = {k: redot('51', b, size=4.9, k=44) for k, b in GL.items()}; P['lunge'][:20, 138:] = 0; P['cross'][80:92, :5] = 0; P['cast'][20:32, 70:] = 0; P['laugh'][78:92, :3] = 0; P['cast'] = P['cast'][:, ::-1]; return {k: raise_(trim(alone(o)) if k != 'cast' else trim(tidy(o)), .9, 1.05) for k, o in P.items()}
@boss
def gloam():
    P = gloams(); L_, T_, H, W = 70, 60, 121, 210; X = {'lunge': 74, 'cross': 33, 'cast': 50, 'laugh': 38}; put = {}
    for k, o in P.items(): q = np.zeros((T_ + H, W, 4), np.uint8); h, w = o.shape[:2]; y0 = T_ + H - h; x0 = L_ + 33 - X[k]; q[y0:, x0:x0 + w] = o; put[k] = q
    ft = T_ + H - 1; low = lambda o, n: drop(o, n, T_ + 74, T_ + 108); p = Boss(P['cross'], [(23, 28, 6, 3), (30, 27, 6, 3)], room=(L_, T_, 80)); Y, XX = np.mgrid[0:T_ + H, 0:W]; blue = lambda o: (o[..., 2] > 150) & (o[..., 0] < 120) & (o[..., 3] > 0)
    def gem(o, ph): m = blue(o) & (light(o) > 28) & (Y < T_ + 34) & (XX < L_ + 20); return mixed(o, m, 'b8e8ff', .3 + .3 * sin(ph))
    def idle(i):
        ph = i / 8; o = put['cross']; o = wave(o, (XX > L_ + 44) & (Y > T_ + 62), 1.6, 40, -ph, T_ + 62, T_ + 110); o = gem(o, ph)
        if i == 6: o = shut(o, *[(x + L_, y + T_, w, h) for x, y, w, h in ((23, 28, 6, 3), (30, 27, 6, 3))])
        return low(o, R(1 - cos(ph)))
    tw = lambda o, ph, n=10, x=-4, y=16, far=26: sparks(o, L_ + x, T_ + y, ph, ('e8fbff', '5cc8ff', '2060e0'), n, far, 26, 10)
    cl = lambda o, ph: wave(o, (XX > L_ + 60) & (Y > T_ + 56) & (Y < T_ + 104), 2, 44, -ph, L_ + 60, L_ + 110, up=True)
    fr = dict(idle=[idle(i) for i in range(8)], wind=[low(tw(put['cast'], .2, 8, 22, -4), 3), tw(put['cast'], .5, 14, 22, -6, 30)], attack=[slide(tw(cl(put['lunge'], .1), .2, 12, -38, 32), 8), slide(tw(cl(put['lunge'], .3), .4, 16, -38, 32, 34), -2), slide(tw(cl(put['lunge'], .5), .7, 10, -38, 32, 40), -4), low(put['cross'], 3)], hurt=[slide(lean(low(shut(put['laugh'], (L_ + 28, T_ + 22, 1, 1)), 4), 10, foot=ft, top=ft - 115), 5), lean(low(put['cross'], 3), 5, foot=ft, top=ft - 115)], trick=[low(put['laugh'], 3), put['laugh'], low(put['laugh'], 2)])
    def halo(o, v):
        d = np.hypot(XX - L_ - 9, (Y - T_ - 3)); b = (np.tile(BAYER, (o.shape[0] // 4 + 1, W // 4 + 1))[:o.shape[0], :W] + .5) / 16; m = (o[..., 3] == 0) & (v * (1.2 - d / 42) > b); q = o.copy(); q[m] = hexc('2c60e8'); q[m & (d < 24)] = hexc('5cc8ff'); return q
    fr['ult'] = [tw(halo(put['cast'], .6), .1, 14, 22, -6, 40), tw(halo(slide(put['cast'], 0, -4), 1.), .3, 20, 22, -8, 60), tw(halo(slide(put['cast'], 0, -6), 1.2), .6, 24, 22, -8, 80), tw(halo(put['cast'], .7), .85, 14, 22, -6, 60)]
    look = put['cross']; fr['climb'] = [low(look, 6), slide(look, 0, 0), low(slide(cl(put['lunge'], .2), 0), 2)]
    kn = drop(put['lunge'], 14, T_ + 66, T_ + 112); fr['fall'] = [slide(lean(low(put['laugh'], 6), 12, foot=ft, top=ft - 115), 6), slide(drop(put['cross'], 26, T_ + 56, T_ + 112), 4), slide(drop(put['cross'], 56, T_ + 46, T_ + 114), 4), slide(drop(put['cross'], 78, T_ + 34, T_ + 116), 4)]
    F = []; A = {}
    for k, v in fr.items(): A[k] = [len(F), len(v)]; F += v
    A['idle'] += [6]; p.T, p.h = T_, H; return p, F, A, 33

# ---- the thing that isn't the princess
@boss
def becalyn():
    b0 = big_('becalyn'); b0 = grow(pad(b0, 0, 26, 0), 26, 148, 186); H, W = b0.shape[:2]; e = big_('eye'); eh, ew = e.shape[:2]; ey_, ex_ = np.mgrid[0:eh, 0:ew]
    la = poly(e.shape, (-1, 36), (34, 36), (36, 84), (52, 86), (56, 128), (40, 132), (24, 170), (-1, 172)); la &= ~poly(e.shape, (30, 60), (50, 56), (50, 84), (36, 84)); ra = poly(e.shape, (118, 86), (118, 44), (158, 34), (159, 170), (118, 170), (112, 128), (100, 122), (100, 88)); black = lambda o, f=.5: mixed(lit(o, o[..., 3] > 0, .62), light(o) < 38, '0a0610', f)
    L_, T_, R_ = 104, 40, 104; Hc, Wc = T_ + H, L_ + W + R_; cx = L_ + 46; body0 = np.zeros((Hc, Wc, 4), np.uint8); body0[T_:, L_:L_ + W] = b0; y, x = np.mgrid[0:Hc, 0:Wc]; EY = T_ + 56; eye = np.hypot((x - cx) / 16., (y - EY) / 11.) < 1.; dark = black(body0); body = dark.copy(); body[eye] = body0[eye]; body = mixed(body, eye & (light(body0) > 60), 'fff4e4', .25)
    arms = []; ax, ay = cx - 74, EY - 51
    for m in (la, ra): q = np.zeros_like(body); src = black(part(e, m), .35); q[ay:ay + eh, ax:ax + ew] = src; arms.append(q)
    sh = [(cx - 22, EY + 44), (cx + 26, EY + 44)]
    def limbs(ph, open_=0., sway=5., far=1., jit=0): # three to a side, each a little behind the last one
        back = np.zeros_like(body)
        for j, (d, dx, dy, k) in enumerate(((-34, 6, -10, .7), (30, 2, 10, .2), (0, 0, 0, 0.))):
            for i in (0, 1):
                g = 1 if i == 0 else -1; q = turn(arms[i], g * (d * far + open_) + g * sway * sin(ph + k + i * .13) + (jit and g * jit * ((j + i) % 2 * 2 - 1)), *sh[i]); q = slide(q, -g * dx, dy); q = wave(q, np.abs(x - cx) > 40, 2.4, 46, ph + k, cx - 40 if i == 0 else cx + 40, cx - 100 if i == 0 else cx + 100, up=True); back = over(back, q)
        return back
    def glare(o, f, col='ff5040'): return mixed(o, eye & (light(o) > 40), col, f)
    def lid(o, n=1.): # down over it, from the top
        q = o.copy(); m = eye & (y < EY - 11 + 22 * n); q[m] = hexc('1a1222'); q[m & ((x + y) % 2 == 0)] = hexc('241a2e'); r = R(EY - 11 + 22 * n); 
        if n > .9: q[EY + 4 + R(.012 * 0), cx - 13:cx + 14] = hexc('07040c'); q[EY + 5, cx - 9:cx + 10] = hexc('54283c')
        return q
    def her(o, v, ph): # the light in there
        X, Y = cx, EY + 62; d = np.hypot((x - X) / 1., (y - Y) / 1.5); b = (np.tile(BAYER, (Hc // 4 + 1, Wc // 4 + 1))[:Hc, :Wc] + .5) / 16; m = (o[..., 3] > 0) & (v * (1.15 + .2 * sin(ph) - d / 20) > b); q = o.copy(); q[m] = hexc('2c8c84'); q[m & (d < 12)] = hexc('5cd0b0'); q[m & (d < 5.5)] = hexc('fff0b0'); return q
    def full(ph, open_=0., br=0, sway=5., jit=0, top=None): b = over(limbs(ph, open_, sway, jit=jit), body); b = top(b) if top else b; return drop(b, br, EY + 60, Hc - 30)
    p = Boss(b0, room=(L_, T_, R_)); B2 = lambda ph: R(1 - cos(ph))
    fr = dict(idle=[full(i / 8, 0, B2(i / 8), top=lambda b: lid(b, 1.) if i == 6 else b) for i in range(8)])
    fr['wind'] = [full(.2, 14, 3), full(.4, 26, 5, top=lambda b: glare(b, .4))]
    fr['attack'] = [lean(full(.5, -10, 0, top=lambda b: glare(b, .6)), -6), slide(lean(full(.6, -30, 4, 2, top=lambda b: glare(b, .8)), -12), -6), slide(lean(full(.7, -24, 5, 2), -10), -5), lean(full(.9, -8, 2), -4)]
    fr['hurt'] = [slide(lean(full(.3, 20, 4, jit=9, top=lambda b: lid(b, .6)), 8), 5), lean(full(.5, 8, 2, top=lambda b: lid(b, .3)), 4)]
    fr['trick'] = [full(.2, 10, 3, top=lambda b: glare(b, .3)), full(.5, 30, 0, top=lambda b: glare(b, .7)), full(.8, 12, 1, top=lambda b: glare(b, .3))]
    def gloom(o, v): d = np.hypot((x - cx) / 1.2, y - EY - 40); b = (np.tile(BAYER, (Hc // 4 + 1, Wc // 4 + 1))[:Hc, :Wc] + .5) / 16; m = (o[..., 3] == 0) & (v * (1.25 - d / 96) > b); q = o.copy(); q[m] = hexc('120818'); return q
    fr['ult'] = [gloom(full(.1, 20, 5, top=lambda b: lid(b, 1.)), .5), gloom(full(.3, 34, 0, top=lambda b: glare(b, .7)), .9), gloom(full(.55, 40, 0, jit=6, top=lambda b: glare(b, 1., 'ff2020')), 1.1), gloom(full(.8, 18, 2, top=lambda b: glare(b, .5)), .6)]
    hug = np.zeros_like(body)
    for i in (0, 1): f = arms[1 - i][:, ::-1]; f = slide(f, 2 * cx - Wc + 1 + (8 if i == 0 else -8), 6); hug = f if hug is None else hug
    def folded(ph): # wrapped round herself, two from each side
        b = over(limbs(ph, -6, 3, .5), body); c = Clay(Wc, Hc, 4); K = ('07040c', '0e0814', '170f20', '21162b', '30203a', '4a3448')
        for j, (dy, s_, z) in enumerate(((36, 1, 2), (52, -1, 4), (70, 1, 6), (88, -1, 8))): w = 2.2 * sin(ph + j * .2); c.limb(curve([(cx - s_ * 28, EY + dy - 12, 6), (cx - s_ * 18, EY + dy + 6, 6.4), (cx + s_ * 4, EY + dy + 9 + w, 5.4), (cx + s_ * 24, EY + dy - 1 + w, 4), (cx + s_ * 33, EY + dy - 14, 2.6), (cx + s_ * 27, EY + dy - 22 - w, 1.4)]), K, z=z)
        return over(b, c.done(line='07040c', check=.45, rough=.2))
    fr['fold'] = [folded(i / 6) for i in range(6)]
    fr['pull'] = [her(slide(full(i / 6, (-14, 10, -18, 6, -10, 12)[i], 2, 3, jit=5, top=lambda b: glare(b, .3) if i % 2 else b), (-3, 2, -2, 3, -1, 1)[i]), .8, i / 3) for i in range(6)]
    fr['shut'] = [her(full(i / 6, -34, 4 + R(1 - cos(i / 6)), 2, top=lambda b: lid(b, 1.)), 1., i / 6) for i in range(6)]
    # it starts out her size
    pr = rimfix(redot('09', (16, 150, 232, 684), size=5.5, k=44), PINK_); pr[11:13, 13:17] = pr[11:13, 13:17]; ph_, pw = pr.shape[:2]; P0 = np.zeros_like(body); P0[Hc - ph_:, cx - pw // 2:cx - pw // 2 + pw] = pr; g_ = []; bay = (np.tile(BAYER, (Hc // 4 + 1, Wc // 4 + 1))[:Hc, :Wc] + .5) / 16; on_ = P0[..., 3] > 0; sil = P0.copy(); sil[on_, :3] = np.round(P0[on_, :3] * np.array([.12, .08, .16])).astype(np.uint8)
    for i in range(12):
        if i == 0: g_.append(P0); continue
        if i < 5: # the dark comes up her
            v = (y - (Hc - ph_ * i / 4)) / 14; q = P0.copy(); m = on_ & (v > bay - .5); q[m] = sil[m]
            if i > 2: q = over(screen(slide(limbs(i / 6, -30, 6), 0, 44), .22 * (i - 2)), q)
            if i == 4: Q = Hc - ph_ + 13; q[Q - 2:Q + 3, cx - 5:cx + 6] = hexc('fff4e4'); q[Q - 2:Q + 3, cx - 2:cx + 3] = hexc('d02028'); q[Q - 1:Q + 2, cx] = hexc('0a0610')
            g_.append(q); continue
        k = (i - 4) / 7; gone = R((H - ph_) * (1 - k) ** 1.4); b = drop(full(i / 6, -30 + 34 * k, 0, 8, top=lambda b: glare(b, .5)), gone, EY + 24, Hc - 12); g_.append(b)
    fr['grow'] = g_
    fr['fall'] = [her(slide(full(.3, 24, 4, 6, jit=10, top=lambda b: lid(b, .5)), 4), .8, .2), her(drop(full(.5, 10, 0, 6, jit=12, top=lambda b: lid(b, 1.)), 40, EY + 24, Hc - 12), 1.1, .3), screen(her(drop(full(.7, -20, 0, 6, jit=12, top=lambda b: lid(b, 1.)), 84, EY + 24, Hc - 12), 1.4, .3), .7), screen(over(P0, screen(drop(full(.9, -30, 0, 6, top=lambda b: lid(b, 1.)), 120, EY + 24, Hc - 12), .4)), 1.)]
    F = []; A = {}
    for k, v in fr.items(): A[k] = [len(F), len(v)]; F += v
    A['idle'] += [5]; A['fold'] += [4]; A['pull'] += [5]; A['shut'] += [5]; A['grow'] += [7]; return p, F, A, 46
from people import PINK as PINK_
K21 = 1.6
CB = dict(block=(70, 514, 552, 1074), stand=(619, 560, 880, 1073), cover=(905, 561, 1178, 1073), hurt=(1178, 635, 1534, 1073)); K74 = 2.048; UB = {k: tuple(int(v * K74) for v in b) for k, b in dict(stand=(178, 48, 310, 327), walk=(402, 53, 608, 327), raise_=(638, 18, 842, 327)).items()}

def inkby(o, m, *c, lo=3, hi=97):
    q = o.copy(); m = m & (o[..., 3] > 0)
    if not m.any(): return q
    L = light(o); a, z = np.percentile(L[m], [lo, hi]); t = np.clip((L - a) / max(4, z - a) * len(c), 0, len(c) - 1).astype(int)
    for i, h in enumerate(c): q[m & (t == i)] = hexc(h)
    return q
def place_(o, H, W, x, y):
    q = np.zeros((H, W, 4), np.uint8); q[y:y + o.shape[0], x:x + o.shape[1]] = o; return q
def reelup(fr, fps=6, **sp):
    F = []; A = {}
    for k, v in fr.items(): A[k] = [len(F), len(v)] + ([sp[k]] if k in sp else [fps] if k == 'idle' else []); F += v
    return F, A
def bez(o, x, y, deg, n=58, ink=('2a3644', '5c7084', '9cb0c0', 'dce8f0'), wide=3.2):
    """His sword, from the hand at x, y. deg: which way it points (0 is right, 90 is down)."""
    H, W = o.shape[:2]; c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg)); yy, xx = np.mgrid[0:H, 0:W]; u = (xx - x) * c + (yy - y) * s; v = -(xx - x) * s + (yy - y) * c; q = o.copy(); w = wide * np.clip((n - u) / 9, 0, 1) ** .8
    e = (u > 5) & (u < n + 1.5) & (np.abs(v) < w + 1.2); q[e] = hexc('1a2028'); m = (u > 6) & (u < n) & (np.abs(v) < w); q[m] = hexc(ink[2]); q[m & (v > .6)] = hexc(ink[1]); q[m & (v < -1)] = hexc(ink[3]); q[m & (np.abs(v) < .6) & (u < n * .7)] = hexc(ink[1])
    g = (np.abs(u - 5) < 2.3) & (np.abs(v) < 9); q[g] = hexc('5c3a14'); g = (np.abs(u - 5) < 1.4) & (np.abs(v) < 8); q[g] = hexc('d8a03c'); g = (u < 4) & (u > -8) & (np.abs(v) < 1.7); q[g] = hexc('4a2a18'); g = np.hypot(u + 9, v) < 2.6; q[g] = hexc('d8a03c'); return q

def whole(o, least=60):
    """Without the crumbs that a cut leaves behind."""
    l, n = nd.label(o[..., 3] > 0, np.ones((3, 3))); z = np.bincount(l.ravel()); q = o.copy(); q[(z < least)[l]] = 0; return q
def cos_(t): return float(np.cos(t))
def sin_(t): return float(np.sin(t))
def coil(o, a, b, r=5.2, ink=('10131e', '2c3850', '54688a', '9cb0c4')):
    """A spring from a to b: rings one behind the other."""
    q = np.zeros_like(o); Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]]; n = max(3, R(np.hypot(b[0] - a[0], b[1] - a[1]) / 4.2)); ux, uy = b[0] - a[0], b[1] - a[1]; l = np.hypot(ux, uy) + 1e-6; ux, uy = ux / l, uy / l
    for i in range(n + 1):
        x, y = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n; u = (X - x) * ux + (Y - y) * uy; v = -(X - x) * uy + (Y - y) * ux; d = np.hypot(u / 2.7, v / r); q[d < 1] = hexc(ink[0]); d2 = np.hypot(u / 1.7, v / (r - 1)); q[d2 < 1] = hexc(ink[1]); lit_ = (d2 < 1) & ((X - x) + (Y - y) < 0); q[lit_] = hexc(ink[2]); q[lit_ & (np.abs(v) < r * .6) & (np.abs(u) < .8)] = hexc(ink[3])
    return q
# ---- the captain
@boss
def captain():
    WHITE = ('34343e', '62626e', '9a9aa2', 'ccc8c4', 'f2ece0'); P = {}
    def beard(o, x, y, l, w=7, sw=0):
        c = Clay(o.shape[1], o.shape[0], 3)
        for i in range(-3, 4): c.limb(curve([(x + i * w / 3.4, y + abs(i) * .4, 2.4), (x + i * w / 3. + sw * .4, y + l * .5, 2.2), (x + i * w / 5 + sw, y + l * (1 - abs(i) * .11), .9)], 4), ('7c7884', 'b0acb0', 'd8d4d0', 'fbf8f0'), z=6 - abs(i))
        c.limb(curve([(x - w, y - 1, 1.5), (x - w * .4, y - 1.6, 2.2), (x, y - .4, 1.6), (x + w * .4, y - 1.6, 2.2), (x + w, y - 1, 1.5)], 4), ('7c7884', 'b0acb0', 'd8d4d0', 'fbf8f0'), z=12); return over(o, c.done(line='3c3844', check=.2, rough=.1, inner=1.6))
    face = dict(block=(58, 41, 24), stand=(33, 31, 22), cover=(31, 31, 20), hurt=(41, 37, 22)); feet = dict(block=72, stand=34, cover=34, hurt=60); H, W, L_, T_ = 151, 280, 100, 44
    for k, b in CB.items():
        o = unpink_(rimfix(redot('21', b, size=3.7, k=44), PINK_)); r, g, bl = (o[..., i].astype(int) for i in range(3)); coat = (g >= r) & (bl <= g + 9) & (np.abs(r - g) < 40) & (chroma(o) < 16) & (light(o) > 17); hh = o.shape[0]
        steel_ = nd.uniform_filter(((bl > g + 9) & (o[..., 3] > 0)).astype(float), 5) > .42; x_ = np.arange(o.shape[1])[None]; y_ = np.arange(hh)[:, None]; bl_ = ((x_ < 15) & (y_ > 84) if k != 'block' else np.zeros_like(coat)) | dict(block=(y_ < 62) | (x_ < 40) & (y_ < 97), stand=(y_ < 44) | poly(o.shape, (37, 54), (54, 52), (66, 49), (74, 56), (72, 84), (58, 106), (41, 90), (37, 70)), cover=(y_ < 44) | poly(o.shape, (39, 28), (52, 26), (64, 21), (75, 30), (74, 56), (62, 79), (45, 66), (39, 44)), hurt=(y_ < 50) | poly(o.shape, (57, 62), (72, 53), (90, 55), (97, 64), (96, 88), (84, 105), (65, 92), (57, 74)))[k]; o = inkby(o, coat & ~steel_ & ~bl_, *WHITE, hi=84 if k == 'stand' else 97)
        if k == 'block': o[poly(o.shape, (3, 112), (0, 106), (38, 80), (46, 78), (52, 90), (46, 98), (34, 102))] = 0; o[76:120, :25] = 0; o = tidy(o)
        P[k] = place_(o, T_ + H, W, L_ - feet[k] + 34, T_ + H - hh)
    at = lambda k, x, y: (x + L_ - feet[k] + 34, y + T_ + H - dict(block=151, stand=139, cover=138, hurt=118)[k]); bd = lambda k, sw=0: beard(P[k], *at(k, *face[k][:2]), face[k][2], sw=sw); ft = T_ + H - 1; low = lambda o, n: drop(o, n, T_ + 70, T_ + 128); ln = lambda o, n: lean(o, n, foot=ft, top=ft - 139)
    def cp(o, k, ph, x0=(18, 40), hang=((4, 118), (70, 124), (84, 112), (62, 44))): # his red cape, behind
        (a, b), = [x0]; pts = [at(k, a, 40), at(k, b + 12, 40), *[at(k, x + (2.4 * sin(ph + i * .2)), y) for i, (x, y) in enumerate(hang[::-1])]]; m = poly(o.shape, *[(R(x), R(y)) for x, y in pts]); q = np.zeros_like(o); yy, xx = np.mgrid[0:o.shape[0], 0:o.shape[1]]; b_ = np.tile(BAYER, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]] / 16 - .5; v = .5 + .34 * np.sin((xx - pts[0][0]) * .24 + (yy - pts[0][1]) * -.03 + sin(ph) * 1.2); t = np.clip(((v + b_ * .4) * 4).astype(int), 0, 3)
        for i, c in enumerate(('4a0e18', '7c1c26', 'a83038', 'cc4a48')): q[m & (t == i)] = hexc(c)
        q[m & ~nd.binary_erosion(m)] = hexc('2a0a10'); return over(q, o)
    bh = ((30, 122), (110, 128), (124, 104), (104, 60)); hand = at('block', 44, 88)
    swing = lambda deg, n=70: bez(bd('block', 3), *hand, deg, n)
    fr = dict(idle=[low(cp(bd('stand', 1.6 * sin(i / 8)), 'stand', i / 8), R(1 - cos(i / 8))) for i in range(8)], wind=[low(cp(bd('cover'), 'cover', .2), 3), ln(low(cp(swing(-62), 'block', .4, (60, 76), bh), 4), 6)], attack=[slide(cp(swing(-120), 'block', .5, (60, 76), bh), -4), slide(ln(cp(swing(176, 78), 'block', .6, (60, 76), bh), -8), -10), slide(ln(low(cp(swing(150, 74), 'block', .7, (60, 76), bh), 3), -6), -10), low(cp(bd('stand'), 'stand', .9), 2)], hurt=[slide(ln(cp(bd('hurt', 4), 'hurt', .2, (36, 54), ((20, 108), (92, 112), (104, 90), (86, 44))), 6), 6), slide(cp(bd('hurt'), 'hurt', .4, (36, 54), ((20, 108), (92, 112), (100, 90), (84, 44))), 3)], trick=[low(cp(bd('cover'), 'cover', .2), 4), slide(cp(swing(-90, 74), 'block', .5, (60, 76), bh), 4, -4), low(cp(bd('cover'), 'cover', .8), 1)])
    tw = lambda o, ph: sparks(o, hand[0], hand[1] - 70, ph, ('ffffff', 'cfe8ff', '9cb8e0'), 14, 34, 20, 8)
    fr['ult'] = [cp(swing(-90, 60), 'block', .1, (60, 76), bh), tw(slide(cp(swing(-90, 80), 'block', .3, (60, 76), bh), 0, -5), .3), tw(slide(cp(swing(-90, 84), 'block', .5, (60, 76), bh), 0, -7), .7), slide(ln(cp(swing(170, 80), 'block', .8, (60, 76), bh), -8), -8)]
    hu = cp(bd('hurt'), 'hurt', .4, (36, 54), ((20, 108), (92, 112), (100, 90), (84, 44))); d_ = lambda n: drop(hu, n, T_ + H - 100, T_ + H - 8); fr['fall'] = [slide(ln(hu, 8), 6), slide(d_(24), 6), slide(d_(52), 6), slide(dust(d_(80), ft, L_ - 10, L_ + 90, .5), 6)]
    F, A = reelup(fr); p = Boss(P['stand'], room=(0, 0, 0)); p.T, p.h = 0, T_ + H; return p, F, A, L_ + 34
def unpink_(o):
    from fighters import unpink; return unpink(o)

# ---- lord umber
@boss
def umber():
    COAT = ('0a0812', '14101e', '201a2e', '30283f', '473c58'); LINE = ('2c0a14', '5c1622', '94262e', 'c44440'); VEST = ('100c16', '1e1826', '302838', '463c4c'); PALE = ('5c4c5c', '9c8890', 'd0bcb8', 'f0e0d4'); IRON = ('0c0a10', '24202a', '443c48', '78707c'); HAIR = ('5c5a6c', '9894a4', 'ccc8d0', 'f8f6f4')
    HX = dict(stand=(20, 19), walk=(20, 19), raise_=(40, 37)); TOP = dict(stand=(6, 38), walk=(5, 40), raise_=(5, 6)); H, W, L_, T_ = 132, 240, 84, 46; feet = dict(stand=26, walk=30, raise_=50); P = {}; V = {}
    for k, b in UB.items():
        o = redot('74', b, size=4.2, k=44); r, g, bl = (o[..., i].astype(int) for i in range(3)); L = light(o); hh, ww = o.shape[:2]; y, x = np.mgrid[0:hh, 0:ww]; hx, hy = HX[k]; head = (np.hypot((x - hx - 6) / 22., (y - hy + 1) / 19.) < 1) & (y < hy + 13); blue = (bl > r + 14) & (bl > g + 8); gold = (r > bl + 46) & (g > bl + 14) & (r - g < 80); fur = ~blue & ~gold & (chroma(o) < 17) & (L > 34) & ~head; skin = (r > 150) & (r - bl > 40) & (r - bl < 130) & (g > 90) & (L > 55); st = np.zeros_like(blue)
        if k != 'raise_': st = (x < 13) & (y < 100) & gold
        else: st = (x < 24) & (y < 58) & (gold | ((x < 12) & (y < 24)))
        crown = head & gold & (y < hy - 6); o[crown] = 0; o[head & (y < hy - 9)] = 0; q = o.copy(); q = inkby(q, blue, *COAT); q = inkby(q, fur, *LINE); vest = gold & ~st & ~head; q = inkby(q, vest | ((L < 34) & ~blue & ~head & (x > 14)), *VEST); q = inkby(q, skin & ~vest & head, *PALE); q = inkby(q, st, *IRON); q = tidy(q)
        if k == 'walk': gl = (np.abs(r - g) < 8) & (np.abs(g - bl) < 8) & (L < 32) & (x < 20) & (y > 70) & (y < 90); q[gl] = 0
        # the head, gone over: hair swept back, a long ear, no crown
        c = Clay(ww + 40, hh + 20, 5); ox, oy = 0, 20; h_ = lambda *p_: [(a + hx + ox, b + hy + oy, r_) for a, b, r_ in p_]
        for i, pts in enumerate((((-3, -10, 3), (8, -14, 4), (20, -8, 4), (32, 4, 2.6), (42, 8, 1)), ((0, -11, 3.4), (12, -11, 4.6), (24, -1, 4), (33, 14, 2.4), (40, 22, .9)), ((3, -9, 3.6), (14, -4, 5), (22, 8, 4), (27, 22, 2.4), (30, 34, .9)), ((7, -5, 3), (14, 4, 4), (17, 14, 3.4), (18, 26, 1.8), (17, 34, .8)))): c.limb(curve(h_(*pts)), HAIR, z=4 + i)
        c.limb(h_((9, 3, 2.6), (14, 0, 2.2), (20, -5, .8)), PALE, z=20); hair = c.done(line='2c2838', check=.3, rough=.12, inner=2); big = np.zeros((hh + 20, ww + 40, 4), np.uint8); big[20:, :ww] = q; m = np.zeros(big.shape[:2], bool); m[20:, :ww] = head & (chroma(o) < 14) & (L > 18) & (y > hy + 3); big = inkby(big, m, *[HAIR[0], HAIR[0], HAIR[1], HAIR[2]]) # what's left of the beard goes white too
        fm = np.zeros(big.shape[:2], bool); fm[20:, :ww] = head & skin; big = over(big, hair); ey, ex = hy + 19, hx - 2; big[ey + 2, ex:ex + 5] = hexc('d0bcb8'); big[ey + 1, ex + 3:ex + 5] = hexc('d0bcb8'); big[ey, ex:ex + 3] = hexc('2c1c2c'); big[ey + 1, ex:ex + 2] = hexc('e84838'); big[ey + 1, ex + 2] = hexc('2c1c2c')
        yo = T_ + H - hh - 20; xo = L_ + 26 - feet[k]; P[k] = place_(big, T_ + H, W, xo, yo); v = np.zeros((T_ + H, W), bool); v[T_ + H - hh:T_ + H, xo:xo + ww] = vest & (y > 20); V[k] = v & (P[k][..., 3] > 0); tx, ty = TOP[k]; P[k + '@'] = (xo + tx, T_ + H - hh + ty)
    Y, X = np.mgrid[0:T_ + H, 0:W]; b = (np.tile(BAYER, ((T_ + H) // 4 + 1, W // 4 + 1))[:T_ + H, :W] + .5) / 16; ft = T_ + H - 1; low = lambda o, n: drop(o, n, T_ + 64, T_ + 116); ln = lambda o, n: lean(o, n, foot=ft, top=ft - 132); bl_ = lambda o, ph, x0=60: wave(o, (X > L_ + x0 - 26) & (Y > T_ + 60) & (light(o) < 45), 2, 40, -ph, L_ + x0 - 26, L_ + x0 + 30, up=True)
    def flame(o, k, ph, big_=1.): # on the end of his cane: it's a candle
        fx, fy = P[k + '@']; o = o.copy(); d = np.hypot((X - fx) / 1., (Y - fy) / 1.2); m = (o[..., 3] == 0) & (big_ * (1. + .2 * sin(2 * ph) - d / 20) > b); o[m] = hexc('c8602c'); fl = (np.abs(X - fx - 1.2 * np.sin((Y - fy) * .5 + ph * 6.28)) < 3.4 * np.sqrt(np.clip(1 - np.abs(Y - fy + 4) / (8. * big_ + 2), 0, 1))); o[fl] = hexc('f88a30'); fl2 = fl & (np.abs(X - fx) < 2) & (Y > fy - 8 * big_); o[fl2] = hexc('ffe080'); return o
    def opened(o, k, ph, lit_=True):
        v = V[k]; o = o.copy()
        if lit_: d = np.hypot(X - X[v].mean(), (Y - Y[v].mean()) / 2.2); h = (o[..., 3] == 0) & (.9 + .15 * sin(ph) - d / 26 > b); o[h] = hexc('a8481c'); o[v] = hexc('5c1c0c'); w = v & (np.sin((Y - Y[v].min()) * .62 + ph * 6.28) > -.2); o[w] = hexc('f08028'); o[w & (np.sin((Y - Y[v].min()) * .62 + ph * 6.28) > .45)] = hexc('ffd870')
        else: o[v] = hexc('07050c'); w = v & (np.sin((Y - Y[v].min()) * .62 - ph * 6.28) > .5); o[w] = hexc('2a1c40'); m = (o[..., 3] == 0) & (.55 + .1 * sin(ph) - np.hypot(X - X[v].mean(), (Y - Y[v].mean()) / 2) / 60 > b); o[m] = hexc('0c0816')
        return o
    st = lambda i, n=8: low(flame(bl_(P['stand'], i / n), 'stand', i / n), R(.5 * (1 - cos(i / n)) * 1.6)); rs = lambda ph, big_=1.: flame(bl_(P['raise_'], ph, 74), 'raise_', ph, big_); wk = lambda ph, big_=1.: flame(bl_(P['walk'], ph, 80), 'walk', ph, big_)
    fr = dict(idle=[st(i) for i in range(8)], wind=[ln(low(rs(.2), 2), 4), ln(rs(.4, 1.4), 7)], attack=[slide(wk(.5, 1.4), -4), slide(ln(wk(.6, 1.7), -9), -12), slide(ln(low(wk(.7, 1.4), 2), -8), -11), st(7)], hurt=[slide(ln(low(P['stand'], 4), 12), 5), ln(low(flame(P['stand'], 'stand', .4, .6), 2), 5)], trick=[low(rs(.2), 3), slide(rs(.5, 1.6), 0, -3), rs(.8)], ult=[low(rs(.1, 1.2), 3), sparks(slide(rs(.3, 2.), 0, -4), P['raise_@'][0], P['raise_@'][1], .3, ('ffe080', 'f88a30', 'c8402c'), 16, 50, 24, 9), sparks(slide(rs(.6, 2.3), 0, -5), P['raise_@'][0], P['raise_@'][1], .6, ('ffe080', 'f88a30', 'c8402c'), 20, 70, 24, 9), rs(.85, 1.4)], open=[opened(st(i, 4), 'stand', i / 4) for i in range(4)], dark=[opened(low(bl_(P['stand'], i / 4), R(1 - cos(i / 4))), 'stand', i / 4, False) for i in range(4)])
    base = P['stand']; dd = lambda n, l: slide(ln(drop(base, n, T_ + 40, T_ + 126), l), l * .4); fr['fall'] = [slide(ln(low(base, 5), 13), 5), dd(34, 9), dd(66, 5), dust(dd(94, 3), ft, L_ - 10, L_ + 70, .5, ('30283f', '94262e'))]
    F, A = reelup(fr); p = Boss(P['stand'], room=(0, 0, 0)); p.T, p.h = 0, T_ + H; return p, F, A, L_ + 26

# ---- the landlord: his crab, a boat for a hat and a house on the boat
@boss
def landlord():
    o = redot('28', FB['hermit'][1], size=3.2, k=44); H0, W0 = o.shape[:2]; y, x = np.mgrid[0:H0, 0:W0]; o[(x < 4) & (y < 60)] = 0; cannon = poly(o.shape, (-1, -1), (112, -1), (112, 34), (99, 34), (101, 50), (88, 50), (86, 34), (77, 30), (74, 34), (72, 56), (60, 56), (62, 42), (30, 48), (-1, 48)); shell = np.hypot((x - 81) / 42., (y - 66) / 31.) < 1; o[cannon] = 0; src = o[..., 3] > 0; gap = shell & (y < 62) & ~src; red = src & shell & (o[..., 0] > 130); i = nd.distance_transform_edt(~red, return_distances=False, return_indices=True); n = (noise(H0, W0, 4, 3) * 9 - 4).astype(int); o[gap] = o[np.clip(i[0] + np.abs(n) % 6, 0, H0 - 1), np.clip(i[1] + n, 0, W0 - 1)][gap]; o[gap & (o[..., 3] == 0)] = hexc('b84850'); T_, L_, R_ = 78, 58, 50; W = W0 + L_ + R_; H = T_ + H0; crab = place_(tidy(o), H, W, L_, T_); m_ = place_(np.repeat((shell & (y < 60))[..., None].astype(np.uint8), 4, 2), H, W, L_, T_)[..., 0] > 0; e = m_ & (nd.binary_dilation(crab[..., 3] == 0)) & (crab[..., 3] > 0); crab[e] = hexc('1c1626')
    crab = inkby(crab, (crab[..., 0].astype(int) > crab[..., 2] + 20) & (light(crab) > 24), '6c2030', 'a03c38', 'cc5c40', 'ec8450', 'f8b070', lo=2, hi=98)
    ex, ey = L_ + 27, T_ + 59; claw = poly((H, W), (L_ + 14, T_ + 104), (L_ + 20, T_ + 80), (L_ + 44, T_ + 76), (L_ + 60, T_ + 90), (L_ + 58, T_ + 106), (L_ + 34, T_ + 118), (L_ + 14, T_ + 118)); back_ = poly((H, W), (L_ - 2, T_ + 98), (L_ - 2, T_ + 72), (L_ + 26, T_ + 68), (L_ + 24, T_ + 98)); hx, hy = L_ + 84, T_ + 44
    def house(ph=0., lamp_=1., tilt=0):
        c = Clay(W, H, 8); q = np.zeros((H, W, 4), np.uint8); Y, X = np.mgrid[0:H, 0:W]; b = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5
        def put(pts, ink, v, line='1c1420'):
            m = poly((H, W), *[(R(hx + a), R(hy + b_)) for a, b_ in pts]); t = np.clip(((v(X - hx, Y - hy) + b * .3) * len(ink)).astype(int), 0, len(ink) - 1)
            for i_, c_ in enumerate(ink): q[m & (t == i_)] = hexc(c_)
            q[m & ~nd.binary_erosion(m)] = hexc(line)
        wood = ('3a2014', '5c361e', '84522a', 'ac7438', 'cc9850')
        put([(-26, -62), (-22, -62), (-22, -14), (-26, -14)], wood, lambda a, b_: .5 - (a + 24) * .1) # mast
        w1, w2 = 2.5 * sin(ph), 2.5 * sin(ph + .3); put([(-27, -60), (-40, -58 + w1 * .5), (-54, -60 + w2), (-52, -48 + w2), (-55, -40 + w2), (-40, -38 + w1 * .5), (-27, -40)], ('8c8078', 'bcb0a0', 'e0d6c4', 'f8f2e4'), lambda a, b_: .62 + .3 * np.sin(a * .32 + ph * 6.28)) # a sheet, for a flag
        put([(20, -56), (28, -56), (28, -34), (20, -34)], ('4a4450', '706a78', '9c96a0', 'c0bcc0'), lambda a, b_: .8 - (a - 20) * .07)
        put([(-14, -36), (36, -36), (36, -8), (-14, -8)], ('3c1c14', '64301c', '8c4a28', 'b06a3a'), lambda a, b_: .78 - (a + 14) * .006 - .3 * (b_ % 6 < 1) - .1 * (b_ < -30))
        put([(-20, -34), (-10, -52), (32, -52), (43, -34)], ('173a54', '24607c', '3a8ca4', '64b8c4'), lambda a, b_: .82 - (a + 20) * .006 - .34 * (b_ % 5 < 1) - .16 * ((a + (b_ // 5) * 4) % 9 < 1))
        for wx in (-7, 18): put([(wx, -30), (wx + 11, -30), (wx + 11, -18), (wx, -18)], ('5c3410', 'e88830', 'ffc858', 'fff0a8') if lamp_ else ('10101c', '1c2030', '1c2030', '2c3448'), lambda a, b_, wx=wx: .95 - np.hypot(a - wx - 5, b_ + 24) * .07, '2c160e'); q[R(hy - 30):R(hy - 17), R(hx + wx + 5)] = hexc('2c160e'); q[R(hy - 24), R(hx + wx):R(hx + wx + 11)] = hexc('2c160e')
        put([(-46, -14), (46, -16), (60, -22), (50, 8), (-36, 8)], wood, lambda a, b_: .9 - (b_ + 16) * .018 - .34 * ((b_ + a * .03) % 6 < 1)); put([(-48, -17), (47, -18), (62, -25), (62, -21), (47, -14), (-47, -13)], wood, lambda a, b_: .86)
        q = smoke(q, hx + 24, hy - 58, ph, ('d8d4dc', 'a8a4b4'), 4, 24, 6, 8); return turn(q, tilt, hx, hy + 6) if tilt else q
    def cr(ph=0., c1=0, c2=0, eye=0, n=0, up=0, hide=False):
        q = crab
        if c2: q = over(turn(part(q, back_), c2 * .4, L_ + 26, T_ + 80), part(q, ~back_))
        if c1: q = over(whole(part(q, ~claw), 40), turn(part(q, claw), c1, L_ + 58, T_ + 92))
        q = q.copy(); wh = (light(crab) > 50) & (crab[..., 0].astype(int) - crab[..., 2] < 150) & (X_ > ex - 4) & (X_ < ex + 17) & (Y_ > ey - 4) & (Y_ < ey + 15); q[wh & (q == crab).all(-1)] = hexc('cc5c40')
        for (x_, y_, r_) in ((ex + 15, ey - 3, 4.6), (ex + 5, ey + 3, 5.6)): # two eyes on their stalks
            d = np.hypot(X_ - x_, Y_ - y_); q[d < r_ + 1.2] = hexc('1c1626')
            if eye == 1: q[d < r_] = hexc('ec8450'); q[(d < r_) & (Y_ > y_)] = hexc('a03c38'); q[(np.abs(X_ - x_) < r_) & (Y_ == R(y_ + 1))] = hexc('1c1626')
            else: q[d < r_] = hexc('fbf4e4'); q[(d < r_) & (X_ - x_ + Y_ - y_ > r_ * .7)] = hexc('d0c4c0'); q[np.hypot(X_ - x_ + r_ * .38, Y_ - y_) < r_ * .5] = hexc('1c1626'); q[R(y_ - 1), R(x_ - r_ * .5)] = hexc('ffffff')
        return q
    Y_, X_ = np.mgrid[0:H, 0:W]; ft = H - 1; low = lambda q, n: drop(q, n, T_ + 82, H - 3)
    def sat(*a, **k): # the boat sits on the shell, and in front of its far edge
        n = k.pop('n', 0); ph = k.pop('ph', 0.); tilt = k.pop('tilt', 0); lamp_ = k.pop('lamp_', 1); return low(over(cr(ph, *a, **k), house(ph, lamp_, tilt)), n)
    ln = lambda q, n: lean(q, n, foot=ft, top=T_)
    fr = dict(idle=[sat(3 * sin(i / 8), -4 * sin(i / 8 + .2), eye=int(i == 6), ph=i / 8, n=R(1 - cos(i / 8)), tilt=.7 * sin(i / 8 + .1)) for i in range(8)], wind=[ln(sat(20, 12, ph=.2, n=3, tilt=2), 3), ln(sat(52, 20, ph=.4, n=4, tilt=4), 6)], attack=[slide(ln(sat(70, 10, ph=.5, tilt=-3), -4), -4, -4), dust(slide(ln(sat(-14, -8, ph=.6, n=4, tilt=-6), -8), -10), ft, L_ - 30, L_ + 60, .2), dust(slide(ln(sat(-8, -4, ph=.7, n=3, tilt=3), -6), -9), ft, L_ - 40, L_ + 60, .5), sat(4, 0, ph=.9)], hurt=[slide(ln(sat(18, 18, eye=1, ph=.3, n=4, tilt=8), 6), 5), ln(sat(6, 6, ph=.5, tilt=3), 3)], trick=[sat(30, 30, ph=.2, n=2), sat(64, 34, ph=.5, tilt=-2), sat(30, 20, ph=.8)])
    fr['ult'] = [sat(30, 30, ph=.1, n=6), slide(sat(74, 40, ph=.3, tilt=-3), 0, -8), slide(sat(80, 44, ph=.55, tilt=3), 0, -8), dust(sat(-10, 0, ph=.8, n=5), ft, L_ - 30, W - 20, .3, n=14, up=26)]
    rim = np.hypot((X_ - L_ - 82) / 45., (Y_ - T_ - 60) / 25.) < 1; low_ = part(cr(), rim); hole = rim & (np.hypot((X_ - L_ - 50) / 13., (Y_ - T_ - 74) / 9.) < 1); low_[hole] = hexc('1c1626'); low_[hole & (np.hypot((X_ - L_ - 50) / 10., (Y_ - T_ - 75) / 6.5) < 1)] = hexc('0c0810'); low_[rim & ~nd.binary_erosion(rim)] = hexc('1c1626'); low_[rim & (low_[..., 3] == 0)] = hexc('6c2030')
    def peek(ph): q = low_.copy(); [q.__setitem__(np.hypot(X_ - L_ - x_, Y_ - T_ - 75) < 2.2, hexc('fbf4e4')) or q.__setitem__((R(T_ + 75), R(L_ + x_ - 1)), hexc('1c1626')) for x_ in (46, 54)] if ph else None; return over(q, house(ph))
    fr['indoors'] = [slide(q, 0, H - T_ - 85) for q in (peek(0.), peek(.5))]
    f_ = lambda n, tilt, ph: drop(slide(over(cr(ph, 24, 24, 1), house(ph, 0, tilt)), 0), n, T_ + 40, H - 4); fr['fall'] = [slide(ln(sat(24, 24, eye=1, ph=.3, n=6, tilt=10, lamp_=0), 6), 5), dust(f_(26, 14, .4), ft, L_, W - R_, .3), dust(f_(44, 20, .5), ft, L_, W - R_, .5), dust(f_(60, 26, .6), ft, L_, W - R_, .8)]
    F, A = reelup(fr); p = Boss(crab, room=(0, 0, 0)); p.T, p.h = 0, H; return p, F, A, L_ + 78

# ---- the undertow: the worm in 34 with its books off, dyed, and put in the sea
SEA = ('0c1a26', '143848', '1c5a66', '2c8484', '54b0a0', '9cdcc0'); PALE_ = ('3c6468', '6c9c94', 'a4c8b4', 'd4e8d0', 'f4f8e4'); WET = ('10304e', '1c5478', '2f7fa0', '62b4c4', 'c8ecec')
def sea(o, cx, y, rx, ry, ph, front=False, foam=()):
    """The water it comes out of: an ellipse in dithered rings. front: only the part in front of it."""
    Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]]; b = np.tile(BAYER, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]] / 16 - .5; u, v = (X - cx) / rx, (Y - y) / ry; d = np.hypot(u, v); m = d < 1; t = .42 + .22 * np.sin(d * 15 - ph * 6.28) + .18 * np.sin(X * .16 + Y * .9 + ph * 6.28) + (.2 - .3 * v) * .5; k = np.clip(((t + b * .4) * 5).astype(int), 0, 4); q = np.zeros_like(o)
    for i, c in enumerate(WET): q[m & (k == i)] = hexc(c)
    q[m & (d > .93) & (b > -.2)] = hexc('e8f8f4'); q[m & (d > .975)] = hexc('1c5478')
    if front: q[~(m & (v > .1))] = 0
    for x, w in foam:
        for j, i in enumerate(range(-w, w + 1, 4)):
            e = 1 - (i / (w + 3.)) ** 2; h = (1.2 + 3.4 * abs(np.sin(j * 2.3 + x))) * (.35 + .65 * e) * (1 + .3 * np.sin(j * 1.7 + ph * 6.28)); yy_ = y + ry * (.2 + .24 * e) + 1.6 * np.sin(j * 1.9 + x); f = np.hypot((X - x - i) / (h * 1.15), (Y - yy_) / h) < 1; q[f] = hexc('f8fffc'); q[f & (Y > yy_ + h * .3)] = hexc('9cd4dc'); q[f & (Y > yy_ + h * .3) & ((X + Y) % 2 == 0)] = hexc('d4f0ee')
    return over(o, q)
@boss
def undertow():
    was = LL.ground
    try: LL.ground = lambda a: np.array([0, 90, 0.]); o = raise_(redot('34', bx(404, 646, 765, 1072), size=2.9, k=48))
    finally: LL.ground = was
    neck = poly(o.shape, (12, 22), (30, 8), (44, 0), (84, -2), (112, 16), (122, 60), (116, 84), (101, 84), (90, 87), (82, 91), (74, 96), (72, 108), (70, 116), (74, 136), (44, 136), (41, 118), (40, 100), (47, 82), (60, 70), (78, 62), (78, 46), (66, 54), (46, 74), (24, 74), (24, 58), (34, 46), (22, 47), (12, 36)); tail_ = part(o, poly(o.shape, (-2, 74), (30, 74), (36, 94), (22, 95), (20, 86), (8, 92), (-2, 92))); hump_ = part(o, poly(o.shape, (97, 86), (110, 82), (118, 77), (124, 82), (134, 110), (110, 113), (113, 98), (113, 91))); n = part(o, neck)
    L_, T_ = 84, 60; W, H = 296, 208; at = lambda x, y: (x + L_, y + T_); w_y = T_ + 134; Y, X = np.mgrid[0:H, 0:W]
    def dye(q):
        L = light(q); warm = q[..., 0].astype(int) - q[..., 2]; c_ = q.copy(); on = q[..., 3] > 0; pale = nd.gaussian_filter(np.where(on, warm + L * .55, 0), 1.6) / np.maximum(.01, nd.gaussian_filter(on.astype(float), 1.6)); return L, on, pale
    L, on, pale = dye(n); y, x = np.mgrid[0:n.shape[0], 0:n.shape[1]]; belly = on & poly(n.shape, (78, 44), (96, 44), (100, 58), (96, 74), (80, 84), (70, 94), (66, 110), (72, 138), (42, 138), (40, 104), (46, 82), (62, 68), (80, 60)); mouth = on & poly(n.shape, (18, 32), (56, 34), (56, 46), (44, 70), (24, 66), (36, 46)); teeth = mouth & (L > 44); dark = mouth & ~teeth & (L < 26); ey = on & (np.hypot(x - 51, y - 24.5) < 5.5)
    n = inkby(n, on & ~belly & ~teeth, *SEA, lo=2, hi=99); n = inkby(n, belly, *PALE_, lo=3, hi=97); n = inkby(n, teeth, '9c9484', 'e8e0c4', 'fffcec'); n[dark] = hexc('2c0c1c'); n = inkby(n, on & poly(n.shape, (38, 48), (56, 42), (54, 54), (40, 64)) & (L < 34), '5c1c2c', '943444', 'c85460'); n[ey] = hexc('0c1a26'); n[ey & (np.hypot((x - 50) / 4., (y - 25) / 2.8) < 1)] = hexc('ffe070'); n[24:27, 49] = hexc('1a1016'); n[23:25, 47] = hexc('fffce0')
    cut_ = lambda q, h: q[:h]; base = place_(cut_(tidy(n), H - T_), H, W, L_, T_); hump = place_(cut_(inkby(hump_, hump_[..., 3] > 0, *SEA), H - T_ - 28), H, W, L_ + 16, T_ + 28); t2 = inkby(tail_, tail_[..., 3] > 0, *SEA)[:, ::-1]; tail = place_(t2[70:96], H, W, L_ - 84 + 114, T_ + 104)
    jaw = poly((H, W), at(22, 74), at(48, 74), at(74, 53), at(70, 46), at(58, 44), at(50, 50), at(36, 60), at(29, 49), at(24, 56))
    def fins(q, ph, wide_=0.):
        f = np.zeros_like(q)
        for i, (fx, fy, a, l) in enumerate(((92, 8, -30, 20), (108, 30, -6, 24), (114, 54, 14, 24), (106, 80, 36, 20))):
            a_ = np.radians(a + 5 * sin(ph + i * .13)); l_ = l + wide_; c, s = np.cos(a_), np.sin(a_); X0, Y0 = at(fx, fy); tip = (X0 + c * l_, Y0 + s * l_); b_ = [(X0 - 6 + s * 10, Y0 - c * 10), tip, (X0 + c * l_ * .5 - s * 6, Y0 + s * l_ * .5 + c * 6), (X0 + c * l_ * .7 - s * 13, Y0 + s * l_ * .7 + c * 13), (X0 - 6 - s * 13, Y0 + c * 13)]; m = poly(q.shape, *[(R(u), R(v)) for u, v in b_]); g = ((X - X0) * -s + (Y - Y0) * c); t = np.clip(((.75 - np.hypot(X - X0, Y - Y0) / 52. - .3 * ((g.astype(int) % 5) == 0) + (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5) * .2) * 5).astype(int), 0, 4); ink = ('143848', '1c5a66', '2c8484', '54b0a0', '9cdcc0')
            for j, cc in enumerate(ink): f[m & (t == j)] = hexc(cc)
            f[m & ~nd.binary_erosion(m)] = hexc('0c1a26')
        return over(f, q)
    def lure(q, ph, k=1., sw=0.):
        c = Clay(W, H, 4); x0, y0 = at(48, 14); x1, y1 = at(8 + sw + 3 * sin(ph), 14 + 2 * cos(ph)); c.limb(curve([(x0, y0, 2.6), (x0 - 2, y0 - 26, 2.2), ((x0 + x1) / 2 - 4, y0 - 40, 1.9), (x1, y1 - 20, 1.6), (x1, y1, 1.4)], 5), SEA, z=0); q = over(q, c.done(line='0c1a26', check=.2, rough=.1)); b_ = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; d = np.hypot(X - x1, Y - y1 - 5); q = q.copy(); q[(q[..., 3] == 0) & (np.minimum(.86, k * (.95 + .15 * sin(2 * ph)) - d / (26 * max(.4, k))) > b_)] = hexc('d8b850'); q[d < 6.6] = hexc('5c3c14'); q[d < 5.6] = hexc('ffd860') if k > .1 else hexc('6c6450'); q[np.hypot(X - x1 + 1, Y - y1 - 4) < 3.2] = hexc('fffce0') if k > .1 else hexc('8c8468'); return q
    def pose(ph, ln=0, dn=0, jw=0, k=1., out=0, hu=0, sw=0., fw=0., up=0):
        q = base
        if jw: q = over(turn(part(q, jaw), jw, *at(70, 48)), whole(part(q, ~jaw)))
        q = lure(fins(q, ph, fw), ph, k, sw); q = lean(q, ln, foot=w_y, top=T_) if ln else q; q = slide(q, 0, min(dn - up, H - 1)); q[w_y + 2:] = 0
        s_ = sea(np.zeros_like(q), L_ + 66, w_y + 2, 118, 13, ph); h_ = slide(hump, 0, R(2 * sin(ph + .3)) + hu); h_[w_y + 2:] = 0; tl = slide(turn(tail, 6 * sin(ph), L_ + 150, w_y), 0, R(2 * cos(ph)) + hu); tl[w_y:] = 0; s_ = over(over(s_, tl), h_); s_ = over(s_, q); return sea(s_, L_ + 66, w_y + 2, 118, 13, ph, True, ((L_ + 58, 24), (L_ + 134, 17), (L_ + 160, 9)))
    def splash(q, x, n, up, ph): return specks_(q, x, w_y + 2, n, up, ph)
    def specks_(q, x, y, n, up, ph):
        g = np.random.default_rng(7); q = q.copy()
        for i in range(n):
            a, v = (g.random() - .5) * 2, .4 + g.random() * .6; px_, py_ = x + a * 46 * ph, y - up * v * 4 * ph * (1 - ph * .8); r = 1.4 + 2.2 * g.random(); m = np.hypot(X - px_, Y - py_) < r; q[m] = hexc('f8fffc' if g.random() < .55 else '9cd8e0')
        return q
    fr = dict(idle=[pose(i / 8, ln=2 * sin(i / 8), dn=R(1.5 - 1.5 * cos(i / 8)), jw=4 * sin(i / 8 + .1)) for i in range(8)], wind=[pose(.2, ln=8, dn=4, jw=-8, fw=3), pose(.4, ln=18, dn=6, jw=-16, fw=6, sw=6)], attack=[splash(pose(.5, ln=-16, up=4, jw=8, fw=6, sw=-8), L_ + 60, 12, 26, .4), splash(pose(.6, ln=-46, dn=8, jw=12, fw=4, sw=-6), L_ + 50, 20, 30, .6), splash(pose(.7, ln=-40, dn=10, jw=-14, sw=5), L_ + 40, 20, 30, .9), pose(.9, ln=-12, dn=2)], hurt=[pose(.3, ln=20, dn=8, jw=-6, k=.3, fw=5, sw=10), pose(.5, ln=10, dn=4, k=.6)], trick=[pose(.2, dn=20, jw=-12, k=.8), pose(.5, dn=46, jw=-14, k=1.2, hu=4), pose(.8, dn=18, jw=-6, k=1.4)], ult=[pose(.1, dn=40, jw=-12, k=1.3, hu=6), splash(pose(.3, up=6, ln=6, jw=10, k=1.5, fw=8), L_ + 64, 30, 60, .5), splash(pose(.55, up=8, ln=2, jw=12, k=1.6, fw=9), L_ + 64, 30, 60, .8), splash(pose(.8, dn=6, ln=-20, jw=10, k=1.3, fw=4), L_ + 50, 26, 40, .7)])
    fr['fall'] = [pose(.3, ln=22, dn=14, jw=10, k=.3, hu=6), pose(.5, ln=30, dn=50, jw=6, k=.1, hu=20), splash(pose(.7, ln=32, dn=100, k=.0, hu=60), L_ + 80, 24, 30, .5), splash(pose(.9, dn=200, k=0., hu=90), L_ + 80, 20, 16, .8)]
    F, A = reelup(fr); p = Boss(base, room=(0, 0, 0)); p.T, p.h = 0, w_y + 12; F = [f[:w_y + 16] for f in F]; return p, F, A, L_ + 62

# ---- the asker: a sandstone cat with a striped cloth on her head
@boss
def asker():
    SAND = ('4a2c1c', '7c4a26', 'a86c34', 'cc9448', 'e8bc6c', 'f8e0a4'); NEM = ('142c44', '1f4c6c', '2f7494', '58a4b4'); GILD = ('5c3410', '94601c', 'd09430', 'f4cc60', 'fff0a4'); W, H = 296, 178; ft = H - 4; Y, X = np.mgrid[0:H, 0:W]; X0 = 46
    def cat(ph=0., hd=(0, 0), pw=(0, 0), tail=0., eye=1., mouth_=0, glow=0., cr=0, sit=0):
        c = Clay(W, H, 21); x = lambda v: v + X0; hx, hy = hd; px_, py_ = pw; S_ = sit
        c.limb(curve([(x(186), 146, 8), (x(206), 140, 7), (x(214 + 3 * sin(ph)), 116 + 3 * tail, 6), (x(204 + 5 * sin(ph + .1)), 98 + 4 * tail, 6)], 6), SAND, z=-20, tint=-.05); c.ball(x(202 + 5 * sin(ph + .1)), 90 + 4 * tail, 9, 10, SAND, z=-18)
        c.limb([(x(150), 150, 11), (x(116), 160, 9), (x(96), 163, 8)], SAND, z=-14, tint=-.12); c.limb([(x(84), 128, 14), (x(50), 156, 10), (x(20), 162, 9)], SAND, z=-12, tint=-.12) # far legs
        c.limb([(x(84), 112 + S_, 32), (x(118), 108 + S_, 32), (x(152), 116, 33)], SAND, z=0); c.ball(x(162), 134, 32, 32, SAND, z=14); c.ball(x(78), 112 + S_, 26, 38, SAND, z=10); c.limb([(x(166), 158, 13), (x(140), 163, 10), (x(120), 164, 9)], SAND, z=26); [c.ball(x(113 + i * 5), 166, 4.4, 5, SAND, z=33 + i) for i in range(3)]
        c.limb([(x(84), 126 + S_, 17), (x(62 + px_ * .4), 148 + py_ * .3, 13), (x(34 + px_), 160 + py_, 10)], SAND, z=30); [c.ball(x(24 + px_ + i * 6), 164 + py_, 5, 5.6, SAND, z=38 + i) for i in range(3)]
        c.limb([(x(74), 94 + S_, 22), (x(66 + hx * .5), 70 + hy * .5, 19)], SAND, z=22)
        nx, ny = x(74 + hx), 50 + hy; stripe = lambda a, off=0: (lambda u, v: ((v - ny + (u - nx) * .42 + off) % 10 < 5) == a) # the cloth
        for a, ink in ((True, NEM), (False, GILD)): c.ball(nx + 6, ny + 2, 30, 36, ink, z=20, part=700, cut=stripe(a)); c.ball(nx + 16, ny + 34, 19, 28, ink, z=16, part=700, tilt=-14, cut=stripe(a)); c.ball(nx - 2, ny + 32, 11, 22, ink, z=46, part=701, tilt=6, cut=stripe(a, 3))
        fx, fy = x(56 + hx), 52 + hy; c.ball(fx, fy, 21, 23, SAND, z=44); c.ball(fx - 12, fy + 11, 12, 9, SAND, z=56, tint=.04); c.ball(fx - 2, fy + 13, 11, 8, SAND, z=56, tint=.02); c.ball(fx - 8, fy + 19 + mouth_, 9, 5.5, SAND, z=50, tint=-.04); c.ball(fx - 13, fy + 4, 5, 4, ('4a1c18', '7c3428', 'a85038', 'c87450'), z=68)
        c.limb([(fx + 10, fy - 14, 9), (fx + 15, fy - 28, 6), (fx + 17, fy - 38, 1.5)], SAND, z=58); c.limb([(fx + 9, fy - 16, 5), (fx + 13, fy - 27, 3.4), (fx + 15, fy - 34, 1)], ('4a1c18', '7c3428', 'a85038', 'c87450'), z=66); c.limb([(fx - 18, fy - 16, 2.6), (fx - 4, fy - 21, 3), (fx + 14, fy - 14, 3), (fx + 22, fy + 2, 3)], GILD, z=66); c.ball(fx - 10, fy - 26, 5, 8, NEM, z=70); c.ball(fx - 10, fy - 23, 2.4, 3, GILD, z=80)
        for i in range(6): c.ball(x(56 + hx * .4 + i * 6.4), 92 + hy * .4 + S_ + 7 * np.sin(i / 5. * 3.14), 4.4, 5.6, GILD if i % 2 else NEM, z=64 - i)
        o = c.done(line='2c1812', check=.2, rough=.2, inner=2.4)
        for ex, w in ((fx - 15, 6), (fx - 1, 9)): # her eyes, half shut
            m = np.hypot((X - ex) / (w * .62), (Y - fy + 4) / (3.4 * max(.2, eye))) < 1; o[nd.binary_dilation(m, iterations=1)] = hexc('2c1812'); o[m] = hexc('ffd860' if not glow else 'fff8d0'); 
            if eye > .3: o[m & (np.abs(X - R(ex) + 1) < 1.1)] = hexc('1c1010')
            o[R(fy - 8 - 0), R(ex - w * .7):R(ex + w * .8)] = hexc('2c1812'); o[R(fy + 1):R(fy + 2), R(ex + w * .5):R(ex + w * .5 + 5)] = hexc('1f4c6c')
            if glow: d = np.hypot(X - ex, Y - fy + 4); b_ = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; g_ = (glow - d / 15 > b_) & ~m; o[g_] = hexc('ffd860')
        if mouth_ > 2: m = np.hypot((X - fx + 9) / 7., (Y - fy - 16) / (mouth_ * .5)) < 1; o[m] = hexc('3c100c')
        else: [o.__setitem__((R(fy + 16 + abs(i) // 4), R(fx - 8 + i)), hexc('4a2c1c')) for i in range(-8, 9)]
        g = np.random.default_rng(5) # old cracks, moss in them
        for i in range(5 + cr):
            a, b = x(90 + g.random() * 84), 88 + g.random() * 52
            for j in range(R(9 + g.random() * 12)):
                yy, xx = R(b), R(a)
                if 0 <= yy < H and 0 <= xx < W and o[yy, xx, 3]: o[yy, xx] = hexc('4a2c1c'); (o[yy, xx + 1, 3] and o.__setitem__((yy, xx + 1), hexc('f8e0a4')))
                a += g.random() * 2.6 - 1.3; b += 1
        for sx, y0, n_ in ((x(92), 118, 3), (x(128), 124, 2)): # sand runs out of her
            for yy in range(y0, ft):
                for d in range(n_):
                    if (yy * 7 + d * 5 + R(-ph * 24)) % 8 < 5: o[yy, sx + d] = hexc('fff0b4' if (yy + d) % 3 else 'e8bc6c')
            m = np.hypot((X - sx - 1) / 15., (Y - ft) / 7.) < 1; m &= Y <= ft; o[m] = hexc('e8bc6c'); o[m & (((X + Y) % 2 == 0) | (X < sx - 2))] = hexc('f8e0a4'); o[m & ~nd.binary_erosion(m)] = hexc('a86c34')
        o[ft + 1:] = 0; return o
    ln = lambda q, n: lean(q, n, foot=ft, top=20); low = lambda q, n: drop(q, n, 100, 160)
    def breath_(q, ph): return smoke(q, X0 + 34, 68, ph, ('f8e0a4', 'e8bc6c', 'cc9448'), 9, -14, 10, -66)
    fr = dict(idle=[cat(i / 8, (1.4 * sin(i / 8), 1.2 - 1.2 * cos(i / 8)), tail=sin(i / 8), eye=(.12 if i == 6 else 1)) for i in range(8)], wind=[cat(.2, (3, -3), (0, -14), eye=1), cat(.4, (6, -5), (6, -48), eye=1, glow=.5)], attack=[cat(.5, (-6, 0), (-14, -40), mouth_=6), dust(cat(.6, (-12, 8), (-22, 2), mouth_=7, sit=3), ft, X0 - 24, X0 + 60, .2, ('f8e0a4', 'cc9448'), 12), dust(cat(.7, (-10, 7), (-20, 2), mouth_=4, sit=2), ft, X0 - 30, X0 + 70, .5, ('f8e0a4', 'cc9448'), 14, 24), cat(.9, (-3, 1), (-6, 0))], hurt=[slide(cat(.3, (12, 5), (6, -6), eye=.15, mouth_=5, cr=4), 5), cat(.5, (6, 3), eye=.4)], trick=[cat(.2, (2, -4), eye=1, glow=.6), breath_(cat(.5, (-4, -2), eye=1, glow=1., mouth_=7), .4), breath_(cat(.8, (-3, -1), glow=.6, mouth_=6), .8)])
    d_ = lambda n, ph, cr: drop(cat(ph, (4, 8), eye=.12, cr=cr), n, 40, ft - 2); fr['fall'] = [cat(.3, (10, 8), eye=.15, mouth_=5, cr=10), dust(d_(34, .5, 16), ft, X0, X0 + 200, .3, ('f8e0a4', 'cc9448'), 14, 24), dust(d_(72, .7, 24), ft, X0, X0 + 210, .5, ('f8e0a4', 'cc9448'), 20, 34), dust(d_(106, .9, 30), ft, X0, X0 + 210, .8, ('f8e0a4', 'cc9448'), 22, 30)]
    F, A = reelup(fr); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, X0 + 106

# ---- the cellar mother, and what she tucks in
LEG_ = ('2c2238', '4c3c58', '74627c', '9c8a9e', 'c4b6c2', 'e6dedf')
BONE_ = ('3c3048', '6c5c74', '9c8ca0', 'c4b8c4', 'e4dce0', 'fbf6f4'); ROSE = ('5c2438', '8c4454', 'bc6c74', 'dc9c98', 'f4c8bc'); LACE = ('7c84a4', 'acb8d0', 'd8e4ee', 'fbfdff')
@boss
def cellarmother():
    W, H = 292, 184; ft = H - 4; Y, X = np.mgrid[0:H, 0:W]
    LEGS = [(70, 40, 44, 34, 34, 0), (76, 40, 62, 26, 54, 1), (150, 44, 172, 22, 190, 2), (160, 50, 206, 30, 226, 3)] # knee x, knee y, foot...
    def mum(ph=0., b=(0, 0), hd=(0, 0), legs=(0, 0, 0, 0), up=(0, 0, 0, 0), arm=0., eye=1., jaw=0, spread=0., curl=0.):
        c = Clay(W, H, 9); bx_, by = b; hx, hy = hd; ink = BONE_
        for far in (1, 0):
            for i, (kx, fx) in enumerate(((52, 22), (78, 52), (178, 196), (208, 236))):
                s = -1 if i < 2 else 1; o_ = 12 if far else 0; rt = (118 + (i - 1.5) * 9 + bx_, 86 + by); lift_ = up[(i + far * 2) % 4]; fx_ = fx + legs[i] + o_ + s * spread * 8; ky = 30 + (6 if i in (0, 3) else -4) + by * .6 + lift_ * .4 + far * 6; kx_ = kx + legs[i] * .5 + o_ * .6 + s * spread * 5; fy = ft - 4 - lift_ - far * 4
                if curl: kx_, ky, fx_, fy = kx_ + (118 - kx_) * curl * .4, ky + curl * 40, fx_ + (118 - fx_) * curl * .75, fy - curl * 10
                c.limb(curve([(rt[0], rt[1], 5.6), ((rt[0] + kx_) / 2, (rt[1] + ky) / 2 - 7, 5.4), (kx_, ky, 4.6)], 5), LEG_, z=(-46 if far else 30) - i, tint=-.16 if far else 0, part=900 + i + far * 4); c.limb(curve([(kx_, ky, 4.8), (kx_ + (fx_ - kx_) * .3 + s * 4, ky + (fy - ky) * .36, 4.2), (kx_ + (fx_ - kx_) * .62 + s * 3, ky + (fy - ky) * .68, 3.3), (fx_, fy, 2.3)], 5), LEG_, z=(-46 if far else 30) - i, tint=-.16 if far else 0, part=900 + i + far * 4); [c.ball(fx_ + d, fy + 2, 3.2, 2.8, LEG_, z=(-40 if far else 40) - i, tint=-.2 if far else 0) for d in (-3.4, 0, 3.4)]
        ax_, ay = 166 + bx_ * .6, 92 + by; bw = 1 + .02 * sin(ph)
        band = lambda a: (lambda u, v: ((np.hypot(u - ax_ + 30, (v - ay) * .8) + 3) % 15 < 5) == a)
        c.ball(ax_, ay, 42 * bw, 37 * bw, ink, z=0, part=800, cut=band(False)); c.ball(ax_, ay, 42 * bw, 37 * bw, ROSE, z=0, part=800, cut=band(True)); c.ball(ax_ + 34, ay + 16, 9, 9, ink, z=4, tint=-.1)
        c.ball(118 + bx_, 88 + by, 28, 23, ink, z=16); web = lambda a: (lambda u, v: (((np.degrees(np.arctan2(v - 62 - by, u - 108 - bx_)) + 360) % 24 < 5) | (np.hypot(u - 108 - bx_, v - 62 - by) % 9 < 2)) == a); c.ball(116 + bx_, 82 + by, 29, 22, LACE, z=24, part=810, cut=lambda u, v: web(True)(u, v) & (v < 96 + by)); c.ball(116 + bx_, 82 + by, 29, 22, ROSE, z=24, part=810, cut=lambda u, v: web(False)(u, v) & (v < 96 + by)) # her shawl
        for i in range(9): c.ball(92 + bx_ + i * 6.2, 97 + by + 4 * np.sin(i / 8 * 3.14), 3.6, 4.2, LACE, z=46)
        fx, fy = 86 + bx_ + hx, 74 + by + hy; c.ball(fx + 10, fy - 4, 23, 24, ROSE, z=34); c.ball(fx + 26, fy + 8, 8, 9, ROSE, z=30); c.ball(fx, fy, 19, 20, ink, z=48); c.ball(fx - 6, fy + 13 + jaw * .4, 11, 7, ink, z=56, tint=-.02)
        for i in range(10): a = np.radians(-128 + i * 24); c.ball(fx + 5 + 21 * np.cos(a), fy - 2 + 23 * np.sin(a), 5, 5, LACE, z=62 - abs(i - 5))
        c.limb([(fx - 11, fy + 16 + jaw, 2.6), (fx - 13, fy + 23 + jaw, .9)], LACE, z=74); c.limb([(fx - 1, fy + 17 + jaw, 2.6), (fx - 1, fy + 24 + jaw, .9)], LACE, z=74)
        for s in (0, 1): hx_, hy_ = 74 + bx_ + s * 14 + arm * -14, 104 + by - arm * 12 + 2 * sin(ph + s * .5); c.limb([(104 + bx_ + s * 8, 98 + by, 4), (92 + bx_ + s * 12, 113 + by, 3.4), (hx_, hy_, 2.8)], ink, z=60 + s * 8); [c.limb([(hx_, hy_, 1.8), (hx_ - 6 * np.cos(np.radians(a)), hy_ - 6 * np.sin(np.radians(a)), .9)], ink, z=70 + s * 8) for a in (10, 50, 90)]
        lg = c.M == c._ink(LEG_); yy_ = (Y * 1.) % 17 < 4; c.tex(lg & yy_ & (Y > 50), -.2); o = c.done(line='241a30', check=.2, rough=.16, inner=2.2, power=1.75)
        g = np.random.default_rng(3); e_ = nd.binary_dilation(lg) & (o[..., 3] == 0); e_ |= (o[..., 3] > 0) & (nd.binary_erosion(o[..., 3] > 0) == 0) & nd.binary_dilation(lg); ys, xs = np.nonzero(e_) # hairs
        for j in g.permutation(len(ys))[:120]:
            for d in (1, 2): (o.__setitem__((ys[j], xs[j] + (d if j % 2 else -d)), hexc('241a30')) if 0 <= xs[j] + (d if j % 2 else -d) < W and o[ys[j], xs[j] + (d if j % 2 else -d), 3] == 0 else None)
        for ex, ey, r in ((fx - 10, fy - 1, 4.6), (fx + 3, fy - 2, 5.4), (fx - 13, fy - 9, 1.8), (fx - 5, fy - 11, 2.2), (fx + 4, fy - 12, 2.2), (fx + 11, fy - 9, 1.8)):
            m = np.hypot(X - ex, (Y - ey) / max(.16, eye)) < r; o[nd.binary_dilation(m)] = hexc('2a2034'); o[m] = hexc('ffd44c' if r > 3 else 'e0483c')
            if r > 3 and eye > .3: o[m & (np.hypot(X - ex + 1.4, Y - ey - .6) < r * .42)] = hexc('1c1020'); o[R(ey - 2), R(ex + 1)] = hexc('fffce0')
        for x_, y_ in ((-14, 7), (8, 8)): m = np.hypot((X - fx - x_) / 4., (Y - fy - y_) / 2.2) < 1; o[m & ((X + Y) % 2 == 0)] = hexc('dc9c98') # rouge
        bx1, by1 = R(100 + bx_ + hx * .6), R(100 + by + hy * .6)
        for d in (-1, 1): m = np.hypot((X - bx1 - d * 7) / 7., (Y - by1 - d * 1.) / 4.6) < 1; o[m] = hexc('c8343c'); o[m & (Y > by1 + 1)] = hexc('84202c'); o[m & ~nd.binary_erosion(m)] = hexc('3c1018')
        m = np.hypot(X - bx1, Y - by1) < 3.4; o[m] = hexc('ec6c5c'); o[m & ~nd.binary_erosion(m)] = hexc('3c1018')
        o[ft + 1:] = 0; return o
    kn = lambda ph: dict(legs=tuple(1.5 * sin(ph + i * .25) for i in range(4)))
    fr = dict(idle=[mum(i / 8, (0, 1.6 - 1.6 * cos(i / 8)), (1.5 * sin(i / 8 + .1), sin(i / 8)), arm=.2 + .2 * sin(2 * i / 8), eye=.12 if i == 5 else 1.) for i in range(8)], wind=[mum(.2, (6, 2), (4, -2), (4, 8, 0, 0), (0, 14, 0, 0), arm=.6), mum(.4, (12, -6), (5, -4), (6, 14, 0, 0), (26, 44, 0, 0), arm=1., jaw=3)], attack=[mum(.5, (-6, -4), (-5, 0), (-14, -8, 0, 0), (30, 34, 0, 0), arm=.8, jaw=5), dust(mum(.6, (-16, 8), (-9, 6), (-12, -11, 0, 0), arm=1.1, jaw=6), ft, 4, 90, .3), mum(.7, (-14, 7), (-7, 5), (-14, -16, 0, 0), arm=.9, jaw=4), mum(.9, (-4, 2), (-2, 1), (-4, -4, 0, 0), arm=.3)], hurt=[mum(.3, (12, 8), (8, 4), eye=.14, jaw=4, spread=1.4), mum(.5, (6, 4), (3, 2), eye=.5, spread=.7)], trick=[mum(.2, (0, 6), (2, 6), arm=.9, eye=.4), mum(.5, (0, 14), (0, 9), arm=1., eye=.14, spread=.8), mum(.8, (0, 6), (0, 4), arm=.6)], fall=[mum(.3, (8, 10), (6, 6), eye=.14, jaw=5, spread=1.5), mum(.4, (6, 34), (2, 8), eye=.14, curl=.3), dust(mum(.5, (4, 50), (0, 10), eye=.14, curl=.7), ft, 40, 220, .3), dust(mum(.6, (4, 56), (0, 12), eye=.14, curl=1.), ft, 40, 220, .6)])
    F, A = reelup(fr); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, 128
@boss
def egg():
    W, H = 72, 76; ft = H - 4; Y, X = np.mgrid[0:H, 0:W]
    def one(ph=0., tilt=0, cr=0, sq=0., up=0, eye=0, glow=0., gone=0):
        c = Clay(W, H, 3); c.ball(36, ft - 7, 23, 9, LACE, z=0); [c.ball(16 + i * 6.6, ft - 6 + 3 * np.sin(i / 6 * 3.14), 5.4, 4.6, LACE, z=26) for i in range(7)]; c.ball(36, ft - 25 - up + sq * 4, 16 * (1 + sq * .1), 21 * (1 - sq * .16), BONE_, z=6, tilt=tilt, cut=(lambda u, v: v > ft - 22) if gone else None); o = c.done(line='2a2034', check=.22, rough=.14); cx, cy = 36 + tilt * .2, ft - 26 - up + sq * 4; g = np.random.default_rng(2); on = (np.hypot((X - cx) / 15., (Y - cy) / 20.) < 1) & (o[..., 3] > 0) & (Y < ft - 12)
        for i, (a, b) in enumerate(((-9, -9), (-2, -14), (9, -6), (11, 7), (-12, 1), (3, -7))): m = np.hypot((X - cx - a) / (1.6 + g.random() * 1.4), (Y - cy - b) / (1.4 + g.random() * 1.2)) < 1; o[m & on] = hexc('bc6c74' if i % 2 else 'dc9c98')
        x_, y_ = cx + 3, cy - 18
        for i in range(cr * 7): x_ += g.choice([-1.6, -.6, .8, 1.7]); y_ += .9; (o.__setitem__((R(y_), R(x_)), hexc('2a2034')) if 0 <= R(y_) < H and on[R(y_), R(x_)] else None)
        if eye: [o.__setitem__((slice(R(cy + 2), R(cy + 4)), slice(R(cx + d), R(cx + d) + 2)), hexc('2a2034')) for d in (-6, 3)]
        if glow: b_ = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; o[on & (glow - np.hypot(X - cx, Y - cy) / 24 > b_)] = hexc('f4c8bc')
        return o
    F, A = reelup(dict(idle=[one(i / 8, tilt=(0, 0, 0, 0, 5, -5, 3, 0)[i], cr=1, eye=i > 3, glow=.25 + .2 * sin(i / 8)) for i in range(8)], wind=[one(.2, 6, 1, eye=1), one(.4, -7, 2, eye=1, glow=.5)], attack=[one(.5, -9, 2, up=4, eye=1), slide(one(.6, -12, 2, up=6, eye=1), -4), one(.7, 5, 2, sq=.6, eye=1), one(.9, 0, 2, eye=1)], hurt=[slide(one(.3, 9, 2, sq=.5, eye=1), 3), one(.5, 4, 2, eye=1)], trick=[one(.2, 0, 2, sq=.6, eye=1), one(.5, 0, 3, up=5, eye=1, glow=.8), one(.8, 0, 3, eye=1)], fall=[slide(one(.3, 10, 3, sq=.7), 3), one(.5, 0, 4, sq=1.4), crumb(one(.6, gone=1), 9, 2, ('e4dce0', '9c8ca0'), ft - 34, ft, 14, 58), crumb(one(.7, gone=1), 9, 3, ('e4dce0', '9c8ca0'), ft - 12, ft, 8, 64)])); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, 36
@boss
def hatchling():
    W, H = 134, 78; ft = H - 4; Y, X = np.mgrid[0:H, 0:W]
    def kid(ph=0., b=(0, 0), legs=0., up=(0, 0, 0, 0), eye=1., mouth_=0, curl=0.):
        c = Clay(W, H, 6); bx_, by = b; cx, cy = 72 + bx_, ft - 24 + by
        for far in (1, 0):
            for i, (kx, fx) in enumerate(((-20, -30), (-12, -18), (22, 28), (30, 40))): l = up[(i + far * 2) % 4]; c.limb([(cx + (i - 1.5) * 5, cy + 4, 3), (cx + kx * (1 - curl * .5) + far * 4, cy - 14 - l * .3 + far * 3 + curl * 12, 3), (cx + fx * (1 - curl * .8) + far * 5 - legs * (1 if i < 2 else -.3), ft - 2 - l - far * 2, 2.1)], BONE_, z=(-30 if far else 22) - i, tint=-.2 if far else 0)
        c.ball(cx + 14, cy - 2, 17, 15, BONE_, z=0); c.ball(cx + 14, cy - 2, 17, 15, ROSE, z=.4, cut=lambda u, v: np.hypot(u - cx - 4, v - cy) % 10 < 3.4); c.ball(cx - 8, cy, 16, 15, BONE_, z=16); c.ball(cx - 2, cy - 8, 13, 8, ROSE, z=20, tilt=14); [c.ball(cx - 16 + i * 5.4, cy + 12, 3.8, 3.6, LACE, z=34) for i in range(5)]; o = c.done(line='2a2034', check=.22, rough=.12)
        for ex, r in ((cx - 15, 3.4), (cx - 4, 4.2)): m = np.hypot(X - ex, (Y - cy) / max(.2, eye)) < r; o[m] = hexc('1c1020'); (eye > .4 and o.__setitem__((slice(R(cy - 2), R(cy)), slice(R(ex - 1), R(ex + 1))), hexc('fffce0')))
        [o.__setitem__((R(cy - 7), R(cx + d)), hexc('2a2034')) for d in (-15, -9, -3)]
        if mouth_: m = np.hypot((X - cx + 10) / 3.6, (Y - cy - 7) / mouth_) < 1; o[m] = hexc('5c2438'); o[R(cy + 6), R(cx - 12)] = o[R(cy + 6), R(cx - 8)] = hexc('fbfdff')
        o[ft + 1:] = 0; return o
    F, A = reelup(dict(idle=[kid(i / 8, (0, 1.2 - 1.2 * cos(2 * i / 8)), up=tuple(3 if (i // 2) == j else 0 for j in range(4)), eye=.2 if i == 5 else 1.) for i in range(8)], wind=[kid(.2, (4, 3)), kid(.4, (8, 4), up=(10, 6, 0, 0), mouth_=3)], attack=[kid(.5, (-10, -14), 6, (12, 12, 12, 12), mouth_=4), kid(.6, (-20, -4), 8, (4, 0, 6, 6), mouth_=5), kid(.7, (-14, 3), 4, mouth_=3), kid(.9, (-4, 1))], hurt=[kid(.3, (8, 4), eye=.2, mouth_=3), kid(.5, (4, 2), eye=.6)], trick=[kid(.2, (0, 5), eye=.6), kid(.5, (0, -7), up=(8, 8, 8, 8), mouth_=4), kid(.8, (0, 2))], fall=[kid(.3, (8, 4), eye=.2, mouth_=3), kid(.4, (6, 8), eye=.2, curl=.4), kid(.5, (4, 10), eye=.2, curl=.8), kid(.6, (4, 11), eye=.2, curl=1.)])); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, 74

# ---- on the map: his own small ones from 32, and the rest from the big ones
from foes import Small
SB = dict(twokings=(10, 150, 412, 628), strawking=(380, 160, 925, 622), mill=(885, 160, 1348, 632), tangle=(1330, 160, 1792, 632), bookwyrm=(436, 750, 892, 1186), firstwarden=(900, 750, 1345, 1178)); SB['pond-man'] = (0, 752, 436, 1176)
def shrink(o, tall, line='1a1420'):
    """A smaller one: each dot takes the commonest of the colours it covers, dark lines first, and the outline's drawn again."""
    o = trim(o); H, W = o.shape[:2]; k = H / tall; h, w = tall, max(1, R(W / k)); q = np.zeros((h, w, 4), np.uint8); L = light(o)
    for y in range(h):
        for x in range(w):
            c = o[int(y * k):max(int(y * k) + 1, int(np.ceil((y + 1) * k))), int(x * k):max(int(x * k) + 1, int(np.ceil((x + 1) * k)))].reshape(-1, 4); a = c[c[:, 3] > 0]
            if len(a) < .5 * len(c): continue
            m = np.median(a[:, :3], 0); q[y, x] = a[np.argmin(np.abs(a[:, :3].astype(float) - m).sum(1))]
    on = q[..., 3] > 0; e = np.pad(on, 1); g = (e[:-2, 1:-1] | e[2:, 1:-1] | e[1:-1, :-2] | e[1:-1, 2:]); q = pad(q, 1, 1, 1, 1); on = q[..., 3] > 0; out = nd.binary_dilation(on) & ~on; q[out] = hexc(line); return trim(tidy(q))
def his(k, **q):
    bare_of('32'); o = trim(alone(tidy(redot('32', SB[k], size=q.pop('size', 5.3), k=44)))); e = (o[..., 3] > 0) & nd.binary_dilation(np.pad(o[..., 3] == 0, 1, constant_values=True), iterations=3)[1:-1, 1:-1]; r, g, b = (o[..., i].astype(int) for i in range(3)); pk = e & (np.minimum(r, b) > g + 16) & ~((o[..., 0] > 200) & (g > 110)) # what's left of the pink sheet round the edge
    if k == 'pond-man': pk &= g < 60
    if pk.any(): ok = (o[..., 3] > 0) & ~pk; i = nd.distance_transform_edt(~ok, return_distances=False, return_indices=True); f = o[i[0], i[1]].astype(float); f[..., :3] *= .72; o[pk] = f[pk].astype(np.uint8); o[pk, 3] = 255
    return o
def wsteel(k, eye, clock=None):
    from foelift import S; o = fetch_(k); H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; r = np.hypot(x - eye[0], y - eye[1]) < eye[2]; b = np.hypot(x - clock[0], y - clock[1]) < clock[2] if clock else None; return steel(o, r, b), r, b
def fetch_(k): from foelift import fetch, S; return fetch(k, S)
def msmall(o, eyes=(), rows=None, flies=0, parts=None, back=None, face=None):
    p = Small(o, eyes, rows, parts=parts); F, A = p.map(flies); return p, F, A
def mrun(o, r, b, rows=None, flies=0):
    p = Small(o, [], rows, parts=lambda s, q, ph: running(q, np.pad(b if b is not None else r & False, ((s.T, q.shape[0] - s.T - b.shape[0] if b is not None else q.shape[0] - s.T - r.shape[0]), (s.L, q.shape[1] - s.L - r.shape[1]))), np.pad(r, ((s.T, q.shape[0] - s.T - r.shape[0]), (s.L, q.shape[1] - s.L - r.shape[1]))), ph)); F, A = p.map(flies); n = 9 # asleep, the lights are out
    M_ = np.pad(r, ((p.T, F[9].shape[0] - p.T - r.shape[0]), (p.L, F[9].shape[1] - p.L - r.shape[1]))); 
    for i in (9, 10): z = p.o.copy(); z = running(z, np.zeros(z.shape[:2], bool), M_, 0, 0); F[i] = p.low(z, max(2, R(p.h * .05)) + i - 9)
    return p, F, A
def balls(o, *what):
    Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]]
    for c, x, y, rx, ry in what: o[np.hypot((X - x) / rx, (Y - y) / ry) < 1] = hexc(c) if c else 0
    return o
def dabs(o, *what):
    for c, x, y, w, h in what: o[y:y + h, x:x + w] = hexc(c) if c else 0
    return o
def front(k, tall):
    p, F, A, ax = WHOS[k](); f = F[A['idle'][0]]; o = shrink(f, tall); Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]] # and by hand where it's too small to come out by itself
    if k == 'captain': dabs(o, ('24384a', 9, 11, 15, 1), ('12141e', 11, 12, 11, 2), ('9cc0d0', 12, 10, 4, 1), ('f4ece0', 13, 14, 7, 1)); dabs(o, ('e8b848', 24, 31, 1, 2), ('e8b848', 26, 31, 1, 2), ('e8b848', 28, 31, 1, 2), ('d8a03c', 24, 33, 5, 5), ('7c5420', 26, 36, 1, 2))
    if k == 'landlord': o[(Y < 12) & (X > 56)] = 0; dabs(o, ('4a4450', 59, 9, 5, 5), ('9c96a0', 60, 10, 2, 4)); balls(o, ('1c1626', 25, 47.5, 4.2, 4.2), ('fbf4e4', 25, 47.5, 3.1, 3.1), ('1c1626', 18.5, 50.5, 5, 5), ('fbf4e4', 18.5, 50.5, 3.9, 3.9)); dabs(o, ('1c1626', 22, 47, 2, 2), ('1c1626', 15, 50, 2, 3))
    if k == 'undertow': m = (X < 34) & (Y > 14) & (Y < 32) & (o[..., 0] > 150) & (X < 33); o[(X < 32) & (Y > 14) & (Y < 32) & ~((np.abs(X - 26) < 3) & (Y < 21))] = 0; balls(o, ('5c3c14', 26, 23, 4.2, 4.2), ('ffd860', 26, 23, 3.2, 3.2), ('fffce0', 25.4, 22.4, 1.7, 1.7))
    if k == 'umber': o[(X < 10) & (Y < 22)] = 0; dabs(o, ('24202a', 6, 20, 2, 12), ('0c0a10', 4, 19, 6, 2), ('443c48', 5, 18, 4, 2)); balls(o, ('f88a30', 6.6, 14, 2.4, 4.4), ('ffe080', 6.6, 15.4, 1.4, 2.6)); dabs(o, ('f88a30', 7, 8, 1, 2), ('e84838', 13, 12, 2, 1))
    if k == 'asker': dabs(o, ('2c1812', 11, 14, 5, 1), ('ffd860', 12, 15, 3, 2), ('1c1010', 12, 15, 1, 2), ('2c1812', 17, 14, 6, 1), ('ffd860', 18, 15, 4, 2), ('1c1010', 19, 15, 1, 2), ('a85038', 13, 19, 4, 2), ('4a2c1c', 13, 23, 9, 1))
    if k == 'cellarmother': dabs(o, ('1c1020', 27, 23, 2, 2), ('1c1020', 32, 22, 2, 2), ('fbfdff', 27, 30, 1, 3), ('fbfdff', 31, 30, 1, 3))
    return o
def m_mill():
    o = his('mill'); p = Small(o); H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; cx, cy = W / 2, H * .44; warm = (light(o) > 30); body_ = (np.hypot((X - W / 2) / (W * .30), (Y - H * .38) / (H * .27)) < 1) | ((np.abs(X - W / 2) < W * .3) & (Y > H * .5) & (Y < H + 1) & ~((np.abs(np.abs(X - W / 2) - (Y - cy)) < 9) & (np.abs(X - W / 2) > W * .16))); return o, body_
MB = {}
def mb(f): MB[f.__name__[2:].replace('_', '-')] = f; return f
@mb
def b_twokings():
    o = his('twokings'); W = o.shape[1]; l = lambda s, q, ph: over(slide(part(q, s.box(-20, -30, W // 2 + 20 - 1, 200)), 0, -R(1.4 * max(0, sin(ph)))), slide(part(q, ~s.box(-20, -30, W // 2 + 20 - 1, 200)), 0, -R(1.4 * max(0, -sin(ph))))); return msmall(o, parts=l, rows=(o.shape[0] - 14, o.shape[0] - 4))
@mb
def b_strawking(): o = his('strawking'); return msmall(o, parts=lambda s, q, ph: wave(q, s.box(-10, 16, 28, 44) | s.box(o.shape[1] - 18, 16, 28, 44), 1.3, 20, -ph, s.T + 40, s.T + 18))
@mb
def b_mill(): return msmall(his('mill'), rows=(60, 78))
@mb
def b_tangle(): o = his('tangle'); return msmall(o, [(22, 31, 12, 10, '1c6034'), (46, 31, 13, 10, '1c6034')], (20, 70), parts=lambda s, q, ph: wave(q, s.box(-10, 50, 110, 60), 1.4, 16, -ph, s.T + 56, s.T + 84))
@mb
def b_pond_man(): return msmall(his('pond-man'), [(26, 23, 9, 8, '3c8c28'), (47, 23, 9, 8, '3c8c28')], (12, 40))
@mb
def b_bookwyrm(): return msmall(his('bookwyrm'), rows=(30, 66))
@mb
def b_firstwarden():
    o = his('firstwarden'); H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; r = np.hypot((X - 38.5) / 1., (Y - 18.5) / 1.) < 11; b = np.hypot(X - 38.5, Y - 58.5) < 4.4; q = steel(o, r, b); return mrun(q, r, b)
@mb
def b_doorkeeper():
    q, r, b = wsteel('spear', (19, 23.5, 2.6), (18, 35.5, 3.6)); Y, X = np.mgrid[0:q.shape[0], 0:q.shape[1]]; r = (np.hypot(X - 16.5, Y - 23.5) < 1.6) | (np.hypot(X - 22.5, Y - 23.5) < 1.6); b = np.hypot(X - 18.5, Y - 36) < 3.6; q[(np.hypot(X - 18.5, Y - 36) < 4.8)] = hexc('10131e'); q[r] = hexc('ff3c30'); q[23, 16] = q[23, 22] = hexc('ffc89c'); d = np.hypot(X - 18.5, Y - 36); q[b] = hexc('1c7cd0'); q[d < 2.6] = hexc('3cb4f8'); q[np.hypot(X - 18, Y - 35.4) < 1.5] = hexc('e0ffff'); return mrun(q, r, b)
@mb
def b_bellringer(): return mrun(*wsteel('rustcrab', (22, 14, 5), (40, 14, 5)))
@mb
def b_lamplighter(): return mrun(*wsteel('eyeball', (36, 20, 9), None), flies=6)
@mb
def b_broom_robot():
    q, r, b = wsteel('toy', (28, 14, 5), None); H, W = q.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; q[poly(q.shape, (-1, 28), (15, 28), (17, 33), (16, 41), (13, 50), (-1, 50))] = 0; c = Clay(W, H, 3); c.limb([(18, 27, 2), (13, 33, 2.4)], STEELB[1:], z=2); c.limb([(18, 14, 1.3), (9, 42, 1.3)], ('3a2014', '6c4422', 'a87438', 'd8a45c'), z=6); c.ball(13, 33, 3.2, 3, STEELB[1:], z=12); c.limb([(9.4, 39, 2.4), (8, 44, 4), (7, 48, 5)], ('6c4a1c', 'a87a2c', 'd8ac48', 'f4d880'), z=8); o = c.done(line='10131e', check=.2, rough=.2)
    q = over(q, o); q[H - 1:] = q[H - 1:]; [q.__setitem__((slice(42, 48), x), hexc('8a6024')) for x in (5, 8, 11) if q[43, x, 3]]; return mrun(q, r, None)
@mb
def b_sweeper(): return b_broom_robot()
def tapes(k, tall, eyes=(), rows=None, parts=None): return msmall(front(k, tall), eyes, rows, parts=parts)
@mb
def b_captain(): return tapes('captain', 62)
@mb
def b_umber(): return tapes('umber', 62)
@mb
def b_landlord(): return tapes('landlord', 82)
@mb
def b_undertow(): return tapes('undertow', 78)
@mb
def b_asker(): return tapes('asker', 72)
@mb
def b_cellarmother(): return tapes('cellarmother', 68)
def maps_(): return {k: f() for k, f in MB.items()}

# ---- the very big ones that bigones.js brings down, gone over: his palettes, grain in place of flat ink
def old_big(k):
    import json, subprocess, io; from lift import OUT; from PIL import Image
    a = json.load(open(OUT + '/atlas.json'))[k]; im = Image.open(f"{OUT}/{a['s']}.png").convert('RGBA'); return a, im
def grain(o, inks, seed=1, amount=.16, k=5):
    """inks: [(where, colours)]. The light on it stays, the colours are new and there's a grain in it."""
    H, W = o.shape[:2]; n = (noise(H, W, k, seed) - .5) * amount * 1.4 + (np.random.default_rng(seed).random((H, W)) - .5) * amount * .8 + (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .47) * .14; L = light(o); q = o.copy()
    for m, c in inks:
        m = m & (o[..., 3] > 0)
        if not m.any(): continue
        a, z = np.percentile(L[m], [2, 98]); t = np.clip(((L - a) / max(6, z - a) + n) * len(c), 0, len(c) - 1).astype(int)
        for i, h in enumerate(c): q[m & (t == i)] = hexc(h)
    return q
CLAW = ('3c1024', '6c2030', 'a03c38', 'cc5c40', 'ec8450', 'f8b070', 'ffdca8'); BLADE = ('2a3644', '4c6074', '7c94a8', 'acc4d0', 'dcecf0', 'ffffff'); GOLDY = ('4a2a10', '84521c', 'c0882c', 'eabc4c', 'fce894'); LEAF = ('10261e', '1c4a2c', '2c6c34', '4c9438', '7cbc48', 'b4dc6c'); WOODY = ('1c1218', '38241e', '5c3e2a', '846040', 'ac8658', 'd0ae7c'); RUBY = ('4a0c1c', '8c1c2c', 'd03c40', 'f8908c'); DEEP = ('0c1a30', '123050', '1c5078', '2c7898', '50a8b4', '90d8d0', 'd4f8ec')
def regrain(o, inks, seed=1, amount=.17, k=6, line='120e18', blur=2.2):
    """An old one at twice the dots: its corners kept, its light smoothed out, and laid again in his inks with a grain and a check."""
    q = bigger(o); on = q[..., 3] > 0; L = light(q); dark = on & (L < 13); out = q.copy(); n = grain_(q.shape[:2], seed, amount, k)
    for m, c in inks(q):
        m = m & on & ~dark
        if not m.any(): continue
        w = nd.gaussian_filter(m.astype(float), blur); S = nd.gaussian_filter(np.where(m, L, 0), blur) / np.maximum(w, 1e-3); a, z = np.percentile(S[m], [2, 98]); t = np.clip(((S - a) / max(6, z - a) + n) * len(c), 0, len(c) - 1).astype(int)
        for i, h in enumerate(c): out[m & (t == i)] = hexc(h)
    out[dark] = hexc(line); return out
def grain_(hw, seed, amount, k): H, W = hw; return (noise(H, W, k, seed) - .5) * amount * 1.5 + (np.random.default_rng(seed).random((H, W)) - .5) * amount * .7 + (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .47) * .17
def ch(q): return tuple(q[..., i].astype(int) for i in range(3))
def bigs():
    I = {}; inks = {}
    def claw(q): r, g, b = ch(q); pale = (r > 200) & (g > 190); l, n = nd.label(nd.binary_dilation(pale)); y = np.arange(q.shape[0])[:, None]; pale = pale & (y > 200) & (nd.minimum_filter(np.where(q[..., 3] > 0, 1, 0), 21) == 0) & (np.abs(np.arange(q.shape[1])[None] - 168) < 70); return [(~pale, CLAW[:6]), (pale, ('8c6c4c', 'd8b078', 'fcecbc', 'fffcec'))]
    def sword(q): r, g, b = ch(q); red = (r > 120) & (g < 80); gold = (r > b + 50) & ~red & (light(q) > 34); wood = (r > b + 14) & ~red & ~gold; return [(~(red | gold | wood), BLADE), (gold, GOLDY), (wood, WOODY), (red, RUBY)]
    def root(q): r, g, b = ch(q); red = (r > g + 60); leaf = (g > r + 12) & ~red; return [(~(red | leaf), WOODY), (leaf, LEAF[1:]), (red, RUBY)]
    def hill(q): return [(q[..., 3] > 0, LEAF)]
    def wave_(q): r, g, b = ch(q); foam = (light(q) > 84) & (r > 200); return [(~foam, DEEP), (foam & (b > r - 12), ('9cd0dc', 'd4f0f0', 'ffffff')), ((r > 140) & (g > b + 16), ('b4dcb8', 'f4e8a4', 'fff8d8'))]
    def moon(q): return [(q[..., 3] > 0, BLADE[2:])]
    for k, f in dict(claw=claw, sword=sword, root=root, hill=hill, wave=wave_, crescent=moon).items():
        a, im = old_big('big/' + k); F = []
        for x, y, w, h, ox, oy in a['q']: c = np.zeros((a['h'], a['w'], 4), np.uint8); c[oy:oy + h, ox:ox + w] = np.array(im.crop((x, y, x + w, y + h))); F.append(c)
        G = [bigger(c) if k == 'crescent' else regrain(c, f, 3 + i, **(dict(blur=1.4, amount=.12) if k in ('hill', 'root') else dict(blur=2.6, line='0c1a30') if k == 'wave' else {})) for i, c in enumerate(F)]
        if k == 'wave': # where it thins out at the back, a finer check
            for j, q in enumerate(G):
                w = bigger(F[j]); fo = (light(w) > 84) & (w[..., 0] > 200) & (w[..., 3] > 0) & (w[..., 2] > 200); g_ = grain_(fo.shape, j + 1, .7, 7); dn = nd.uniform_filter((~fo).astype(float), 13, origin=(5, 0)); q[fo] = hexc('ffffff'); q[fo & (dn + g_ > .5)] = hexc('d4f0f4'); q[fo & (dn + g_ > .8)] = hexc('9cd0dc')
                # the old picture's own check was one dot to four of ours now: how thick it was there, laid again a dot at a time
                H, W = fo.shape; B_ = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; on = q[..., 3] > 0; fo = on & (light(q) > 62); e = np.zeros((H, W)); e[:, 1:] += fo[:, 1:] != fo[:, :-1]; e[1:] += fo[1:] != fo[:-1]; busy = nd.uniform_filter(e, 9) > .3; busy = nd.uniform_filter(busy.astype(float), 7) > .5
                thick = nd.gaussian_filter((fo & on).astype(float), 3) / np.maximum(nd.gaussian_filter(on.astype(float), 3), .01); fresh = thick > B_; a_ = nd.distance_transform_edt(~(on & fo), return_distances=False, return_indices=True); b_ = nd.distance_transform_edt(~(on & ~fo), return_distances=False, return_indices=True); u = q.copy(); m = busy & on & fresh; q[m] = u[a_[0], a_[1]][m]; m = busy & on & ~fresh; q[m] = u[b_[0], b_[1]][m]
                on = q[..., 3] > 0; al = nd.gaussian_filter(on.astype(float), 7); X = np.arange(q.shape[1])[None] * np.ones((q.shape[0], 1)); z = X > 470; H, W = on.shape; B_ = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; i = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); f = q[i[0], i[1]]; keep = z & (al > B_) & (nd.binary_closing(on, iterations=4) | on); q[z] = 0; q[keep] = f[keep]
        if k == 'crescent':
            H, W = G[0].shape[:2]; al = nd.gaussian_filter((G[0][..., 3] > 0).astype(float), 3); L = nd.gaussian_filter(light(G[0]) * (G[0][..., 3] > 0), 3) / np.maximum(al, .01); n = grain_((H, W), 2, .05, 6); v = L / 100 * al; q = np.zeros_like(G[0]); m = (al > .45) & (v + n * 1.4 > .5); q[m] = hexc('c8dce8'); q[m & (v + n > .66)] = hexc('eef8fc'); q[m & (v > .82)] = hexc('ffffff'); G = [q]
        I['big/' + k] = (G, a['ax'] * 2, a['ay'] * 2, None, None)
    return I
# how much of each counts when places are worked out: left, right, how tall
BODY = {'undertow': [62, 104, 134], 'mill': [90, 92, 200], 'landlord': [66, 68, 150], 'asker': [95, 115, 158], 'cellarmother': [112, 128, 155], 'becalyn': [74, 74, 222], 'pond-man': [86, 86, 141], 'strawking': [48, 52, 186], 'umber': [28, 40, 131], 'doorkeeper': [50, 49, 102], 'sweeper': [50, 49, 91], 'firstwarden': [74, 76, 166], 'tangle': [80, 80, 152], 'wreck': [80, 80, 67]}
def pack(only=None, out='/tmp/n-bosses.pkl'):
    I = {}
    for k, f in WHOS.items():
        if only and k not in only: continue
        t = time.time(); p, F, A, ax = f(); L_ = {'mill': 60, 'becalyn': 104, 'gloam': 70}.get(k); X = (p.L if L_ is None else L_) + ax if p.L or L_ else ax; ys = [np.nonzero(q[..., 3].any(1))[0].max() for q in F[:A['idle'][1]]]; I['wee/' + k] = (F, X, max(ys) if k not in ('undertow',) else p.T + p.h - 8, A, dict(b=BODY[k]) if k in BODY else None); print(k, F[0].shape, X, I['wee/' + k][2], p.T + p.h - 1, round(time.time() - t, 1))
    for k, f in MB.items():
        if only and 'map/' + k not in only: continue
        p, F, A = f(); I['map/' + k] = (F, p.L + p.w // 2, p.T + p.h - 1, A, None)
    pickle.dump(I, open(out, 'wb'))
def strip_(k, up, path, n=None):
    p, F, A, ax = WHOS[k](); print(k, F[0].shape, A); show(F, path, up, cols=8 if F[0].shape[1] < 240 else 6, gap=2)
if __name__ == '__main__':
    if sys.argv[1] == 'look':
        P = {k: big_(k) for k in BIG_}; print({k: o.shape[:2] for k, o in P.items()}); it = list(P.items())
        for i in range(3): sheetgrid(it[i * 3:i * 3 + 3], f'/tmp/b{i}.png', 6, 3)
    elif sys.argv[1] == 'pack': # all of them, or some (added to what's there)
        import glob; pack(sys.argv[3:] or None, f'/tmp/n-bosses-{sys.argv[2]}.pkl')
    elif sys.argv[1] == 'write': # after pack and bigs
        import glob; I = {}; [I.update(pickle.load(open(f, 'rb'))) for f in sorted(glob.glob('/tmp/n-bosses-*.pkl'))]; I.update(pickle.load(open('/tmp/n-bigs.pkl', 'rb')))
        for k, b in BODY.items(): f, x, y, a, _ = I['wee/' + k]; I['wee/' + k] = (f, x, y, a, dict(b=b))
        sheets('n-bosses', I)
    elif sys.argv[1] == 'bigs': I = bigs(); pickle.dump(I, open('/tmp/n-bigs.pkl', 'wb')); show([I['big/' + k][0][0] for k in ('claw', 'sword', 'root', 'crescent')], '/tmp/bs_bigs.png', 1, cols=4, gap=2); show([I['big/' + k][0][0] for k in ('wave', 'hill')], '/tmp/bs_bigs2.png', 1, cols=2, gap=2)
    elif sys.argv[1] == 'map':
        M = {k: MB[k]() for k in (sys.argv[2:] or MB)}; show([r[1][i] for r in M.values() for i in (0, 5, 8, 9)], '/tmp/bs_map.png', 2, cols=12, gap=2); sheetgrid([(k, r[0].o[r[0].T:r[0].T + r[0].h, r[0].L:r[0].L + r[0].w] if hasattr(r[0], 'w') else r[0].o) for k, r in M.items()], '/tmp/bs_mapg.png', 5, 5)
    else:
        for k in sys.argv[1:]: strip_(k, 2, f'/tmp/bs_{k}.png')
