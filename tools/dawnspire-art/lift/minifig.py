"""Minifigures: everybody on the map, one build. Out of the artist's own drawings, put on our dots once, the head larger than the body, then one light, one outline and one face template by hand."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lift import *
HEAD = 23                          # crown to chin, every grown-up
W, H, FOOT, MID = 64, 92, 80, 32; Y_, X_ = np.mgrid[:92, :64]   # the canvas, the ground line, the middle; the rows under the ground are for a foot that's still behind in a step
#      sheet, box, crown, chin (rows on the sheet), middle of head and of body (columns), then rows of the body against dots under the chin, picture pixels to a dot across the body, how soon the head's size gives way to the body's (long hair: later)
WHO = {
    'her':    ('110', (1360, 262, 1792, 1262), 271, 462, 1545, 1556, [(700, 11), (845, 18), (985, 22.5), (1245, 33)], 12.5, 8),
    'him':    ('109', (1030, 60, 1460, 975), 92, 267, 1253, 1262, [(510, 13), (775, 25), (962, 35)], 12.6, 3),
    'bec':    ('111', (1350, 150, 1765, 1180), 167, 360, 1556, 1556, [(640, 12), (1000, 26), (1165, 33)], 14, 8),
    'smith':  ('12', (9, 347, 355, 1043), 353, 511, 205, 196, [(701, 13), (850, 23), (1040, 37)], 10, 3),
    'bard':   ('12', (480, 327, 776, 1042), 408, 547, 621, 632, [(730, 13), (935, 26), (1030, 34)], 10.5, 4),
    'red':    ('108', (800, 460, 1480, 1590), 560, 716, 1128, 1125, [(960, 12), (1150, 21), (1580, 33)], 15, 8),
    'lamp':   ('20', (20, 425, 368, 1056), 434, 576, 190, 205, [(682, 10), (964, 28), (1050, 32)], 10.5, 8),
    'knight': ('93', (1150, 395, 1665, 1300), 408, 608, 1312, 1335, [(810, 11), (1070, 23), (1292, 35)], 14.5, 4),
    'queen':  ('91', (990, 395, 1600, 1322), 465, 628, 1214, 1222, [(850, 11), (1312, 33)], 17, 5),
    'maid':   ('100', (785, 545, 1430, 1512), 580, 771, 1112, 1120, [(950, 11), (1420, 28.5), (1500, 31.5)], 16.5, 4),
    'wiz':    ('51', (715, 190, 1100, 851), 318, 464, 868, 892, [(629, 14), (846, 35)], 11.6, 6),
    'pip':    ('99', (1175, 460, 1650, 1325), 500, 720, 1356, 1378, [(900, 8), (1040, 12), (1190, 19), (1318, 25)], 12.5, 5),
    'baker':  ('18', (23, 485, 366, 1310), 509, 673, 240, 207, [(830, 11), (1055, 21), (1304, 31)], 13.5, 4),
    'her_back': ('112', (30, 435, 262, 965), 442, 542, 135, 138, [(669, 11), (763, 18), (823, 22.5), (958, 33)], 6.6, 8),
    'her_side': ('110', (1070, 240, 1300, 862), 252, 366, 1190, 1178, [(525, 11), (628, 18), (705, 22.5), (850, 33)], 7.7, 8),
    'him_side': ('109', (120, 385, 470, 1020), 396, 552, 285, 308, [(735, 13), (893, 25), (1010, 35)], 9.2, 3),
    'him_back': ('114', (20, 545, 236, 1145), 550, 668, 130, 128, [(825, 13), (1011, 25), (1136, 35)], 8.5, 3),
}
SMALLHEAD = {'pip': 20}
SQ = {}                            # hats too wide for the map: half the width that stays, how much narrower beyond it, the row (from the chin) above which it's lower, how much
CUT = {'bard': [(738, 327, 776, 520), (744, 327, 776, 420)], 'smith': [(322, 342, 355, 545)], 'wiz': [(1056, 190, 1100, 851), (715, 190, 716, 191)], 'red': [(1190, 610, 1480, 700), (1175, 690, 1480, 905), (1215, 905, 1480, 1120), (1230, 905, 1480, 1000)],
       'her_back': [(255, 435, 262, 965)], 'him_back': [(228, 545, 236, 700)]}
ORDER = ['her', 'him', 'bec', 'smith', 'bard', 'red', 'lamp', 'knight', 'queen', 'maid', 'wiz', 'pip']
def sample(n, box, crown, chin, hx, bx, rows, across, ease=8, head=HEAD, k=34, dark=1.15, N=5, soft=.5, reach=.2, cut=(), sq=None):
    """The figure on the dots, once: the head at the head's size, the body at the body's (torso, skirt and legs each by its own step), easing from one to the other below the chin."""
    a = sheet(n); SH, SW = a.shape[:2]; x0, y0, x1, y1 = box; hd = (chin - crown) / head; tall = rows[-1][1]; chinrow = FOOT - tall
    w = 1 + 2 * reach; u = (np.arange(N) + .5) / N * w - reach; ry = (np.arange(H)[:, None] + u[None]).ravel(); rx = (np.arange(W)[:, None] + u[None]).ravel(); r = ry - chinrow; q = [(chin, 0)] + list(rows)
    sy = np.where(r < 0, chin + r * hd, np.interp(r, [v[1] for v in q], [v[0] for v in q])); sy = np.where(r > tall, y1 + 9, sy); t = np.clip(r / ease, 0, 1); t = t * t * (3 - 2 * t); sc = hd + (across - hd) * t; cx = hx + (bx - hx) * t; d_ = np.repeat(rx[None] - MID, len(ry), 0)
    if sq:                                                    # a wide brim drawn in: beyond the head it gets narrower by so much, and a tall hat lower
        i_, g_, top, tg = sq; d_ = d_ + np.sign(d_) * np.maximum(0, np.abs(d_) - i_) * (g_ - 1) * (1 - t[:, None]); sy = np.where(r < top, sy + (r - top) * hd * (tg - 1), sy)
    sx = cx[:, None] + d_ * sc[:, None]
    iy = np.clip(np.repeat(sy.astype(int)[:, None], len(rx), 1), 0, SH - 1); ix = np.clip(sx.astype(int), 0, SW - 1); out = (sy[:, None] < y0) | (sy[:, None] >= y1) | (sx < x0) | (sx >= x1)
    for c in cut: out |= (sy[:, None] >= c[1]) & (sy[:, None] < c[3]) & (sx >= c[0]) & (sx < c[2])
    B = bare_of(n)[iy, ix] | out; P = a[iy, ix]; g0 = ground(a); L_ = lab(P)
    if g0.max() - g0.min() < 40:   # a grey sheet has its own shadow painted under the feet
        s0 = lab(g0 * .66); low = sy > y1 - (y1 - y0) * .1; B |= (np.hypot(L_[..., 1] - s0[1], L_[..., 2] - s0[2]) < 2.6) & (np.abs(L_[..., 0] - s0[0]) < 9) & low[:, None]
    else: h = np.degrees(np.arctan2(L_[..., 2], L_[..., 1])); B |= (np.hypot(L_[..., 1], L_[..., 2]) > 34) & (np.abs((h + 32 + 180) % 360 - 180) < 16)
    ok = ~B; cols, near = few(P[ok].astype(float), k); K = len(cols); idx = np.full(ok.shape, K); idx[ok] = near
    g = np.exp(-((u - .5) / soft) ** 2); wt = np.outer(g, g).ravel(); c = idx.reshape(H, N, W, N).transpose(0, 2, 1, 3).reshape(H, W, N * N); V = np.zeros((H, W, K + 1))
    for i in range(N * N): np.add.at(V, (np.arange(H)[:, None], np.arange(W)[None], c[..., i]), wt[i])
    L = lab(cols)[:, 0]; e = V[..., K] / wt.sum(); v = V[..., :K] * np.where(L < 32, dark, 1.); o = np.zeros((H, W, 4), np.uint8); m = e < .5; o[m, :3] = np.round(cols[v.argmax(-1)[m]]); o[m, 3] = 255
    return rimfix(tidy(o)) if g0[0] > 140 else tidy(o)
def polym(*pts):
    from PIL import ImageDraw
    i = Image.new('1', (W, H)); ImageDraw.Draw(i).polygon(list(pts), fill=1); return np.array(i)
def base(k):
    n, *r = WHO[k]; o = sample(n, *r, head=SMALLHEAD.get(k, HEAD), cut=CUT.get(k, ()), sq=SQ.get(k)); return witch(o) if k == 'red' else o
CURLS = '3a1016 641a1c 8c2a20 b04028 cc5c38'
def witch(o):
    """Her hat at the size of his small drawings (a head and a half wide), put on the dots by itself, and her long curls down both sides."""
    n, *r = WHO['red']; h = sample(n, *r, head=18.5, cut=CUT['red']); hat = polym((0, 0), (63, 0), (44, 24), (43, 32), (40, 35), (38, 34), (35, 30), (31, 29), (27, 32), (23, 36), (18, 39), (8, 42), (0, 43))
    old = polym((0, 0), (63, 0), (63, 32), (41, 34), (37, 29), (34, 26), (28, 26), (24, 30), (20, 35), (16, 39), (10, 43), (0, 44)); o = o.copy(); o[old] = 0; o[(Y_ > 36) & (Y_ < 56) & (X_ < 21)] = 0; o[(X_ > 38) & (Y_ < 52)] = 0
    c = redot(n, (862, 640, 1012, 905), size=6.4, raw=True)[7:41, 11:25]; c[..., 3][(lab(c[..., :3])[..., 0] > 66)] = 0; q = np.zeros_like(o); q[33:67, 11:25] = c; m = (q[..., 3] > 0) & (Y_ < 66); keep = o.copy(); o[m] = q[m]; f = keep[..., 3] > 0; f &= ~((X_ < 22) & (Y_ < 60)); o[f] = keep[f]
    d = c[:, ::-1][2:27, 5:13]; q[:] = 0; q[32:32 + len(d), 37:37 + d.shape[1]] = d; m = (q[..., 3] > 0) & (o[..., 3] == 0); o[m] = q[m]
    L = lab(o[..., :3]); hu = np.degrees(np.arctan2(L[..., 2], L[..., 1])); hair = (o[..., 3] > 0) & (L[..., 0] < 66) & (np.hypot(L[..., 1], L[..., 2]) > 3) & (Y_ < 66) & (((X_ < 27) & (Y_ < 58)) | (X_ < 19) | (X_ > 36) & (Y_ < 58) | (Y_ < 36)); recolour(o, hair, CURLS)
    g = hat & (h[..., 3] > 0); g[:-1] |= False; o[np.roll(g, 1, 0) & ~g & (o[..., 3] > 0)] = hexc('2a0c14'); o[g] = h[g]; return o
def chinof(k): return int(round(FOOT - WHO[k][6][-1][1]))
def unlab(L):
    q = np.asarray(L, float) / 100 @ np.linalg.inv(np.array([[.2105, .7936, -.0041], [1.978, -2.4286, .4506], [.0259, .7828, -.8087]]).T); a = q ** 3 @ np.linalg.inv(np.array([[.4122, .5363, .0514], [.2119, .6807, .1074], [.0883, .2817, .63]]).T)
    a = np.clip(a, 0, 1); return np.round(np.where(a > .0031308, 1.055 * a ** (1 / 2.4) - .055, a * 12.92) * 255)
# ---- one set of colours for everybody, the same list the big figures use
CAST = np.array(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'charsys-colours.json'))), float)
MORE = np.array([hexc(c)[:3] for c in '24262e 3c404a 5c606a 80848c a4a6ac c8c8ca e8e6e2 20304a 34507a 4c749e 6c98c0 96bcd8 1a2c16 2c481e 42682a 5a8636 7ca44a 6e1420 8e1c26 b02830 cc4040 fff0a8 fce080 d89038 a86424'.split()], float)   # what that list has no near colour for: steel and silver hair, the maid's blue, Pip's green, the queen's red, the light on fair hair
CAST = np.concatenate([CAST, MORE])
def snap(o, C=None):
    C = CAST if C is None else C; o = o.copy(); m = o[..., 3] > 0; D = (((lab(o[m][:, :3])[:, None] - lab(C)[None]) * (1, 1.7, 1.7)) ** 2).sum(-1); q = o[m]; q[:, :3] = C[D.argmin(1)]; o[m] = q; return o
def missing(k, far=9):
    """How much of somebody the shared list has no near colour for."""
    o = base(k); m = o[..., 3] > 0; D = np.sqrt(((lab(o[m][:, :3])[:, None] - lab(CAST)[None]) ** 2).sum(-1)).min(1); return round(float((D > far).mean()) * 100, 1), round(float(np.percentile(D, 95)), 1)
def shift(o, dL):
    """Lighter or darker by so much, warm in the light and cool in the shade."""
    L = lab(o[..., :3]).astype(float); L[..., 0] = np.clip(L[..., 0] + dL, 4, 98); L[..., 2] += np.clip(dL, -9, 9) * .12; o = o.copy(); o[..., :3] = unlab(L); return o
def light(o, chin, much=5):
    """One lamp for all of them: warm, upper left. The form comes from the outline: what turns left and up gets it, what turns right and down goes cool; the head shades the neck."""
    m = (o[..., 3] > 0).astype(float); f = nd.gaussian_filter(m, 2.6); gy, gx = np.gradient(f); s = (gx * .8 + gy * .6) / .12; dL = np.clip(s, -1, 1) * much * m
    Y = np.arange(H)[:, None] * np.ones(W); n = (Y > chin) & (Y <= chin + 2) & (np.abs(np.arange(W) - MID) < 6); dL[n] -= 5; return shift(o, dL)
def outline(o):
    """One dot, all round, the thing's own colour gone dark: nearly black in the shade, a step lighter where the light falls."""
    m = o[..., 3] > 0; p = np.pad(m, 1); rim = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); lit = ~p[:-2, 1:-1] | (~p[1:-1, :-2] & p[1:-1, 2:]); L = lab(o[..., :3]); o = o.copy()
    thin = (~p[1:-1, :-2] & ~p[1:-1, 2:]) | (~p[:-2, 1:-1] & ~p[2:, 1:-1]); t = np.where(lit, 34, 26) + np.where(thin, 12, 0); q = L.copy().astype(float); d = rim & (L[..., 0] > t); q[d, 0] = t[d]; q[d, 1:] *= .8; o[..., :3][d] = unlab(q[d]); return o
def specks(o, keep=None):
    """A dot by itself goes with whoever's most like it next door, unless it's much brighter: that's a glint."""
    for _ in range(2):
        L = lab(o[..., :3]); m = o[..., 3] > 0; q = o.copy()
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if not m[y, x] or (keep is not None and keep[y, x]): continue
                r = o[y - 1:y + 2, x - 1:x + 2].reshape(-1, 4); l = L[y - 1:y + 2, x - 1:x + 2].reshape(-1, 3); e = np.sqrt(((l - l[4]) ** 2).sum(-1)); e[4] = 999; e[r[:, 3] == 0] = 999
                if (e < 8).sum() == 0 and (e < 999).sum() > 5:
                    f = e[[1, 3, 5, 7]]; i = [1, 3, 5, 7][int(f.argmin())]
                    if l[4, 0] - np.median(l[e < 999, 0]) < 30: q[y, x, :3] = r[i, :3]
        o = q
    return o
# ---- faces: one template
SKIN = {'fair': '9c5238 dc9468 f6be92 ffdfba', 'warm': '8c3e2a d07a4c f4a876 ffca98', 'pale': '8c4a40 c88870 f0bc9c fcdcbc'}
#      skin, face from column to column, chin row, lash row, near eye and far eye (left column of two), iris (dark, light), brow, middle of the mouth
FACE = {
    'her': ('warm', 27, 37, 44, 37, 28, 34, '6a300c d08020', '8a4a14', 32), 'him': ('warm', 26, 38, 43, 35, 28, 34, '6a300c c87a20', '8a4a14', 31),
    'bec': ('fair', 26, 37, 45, 37, 28, 34, '1c5a2c 58b048', '6a3420', 31), 'smith': ('warm', 27, 38, 40, 33, 30, 35, '5a2c18 9a5830', '2a0c14', 34),
    'bard': ('fair', 25, 36, 44, 36, 27, 33, '146c64 3cb4a4', '6a3018', 31), 'red': ('warm', 26, 36, 46, 38, 28, 34, '5a1c10 b04c24', '5a1418', 32),
    'lamp': ('fair', 26, 37, 47, 39, 28, 34, '1c6c60 58b4a0', '7c7888', 32), 'knight': ('fair', 27, 36, 38, 34, 28, 33, '4a3020 7a5a40', 'a4a6ac', 31),
    'queen': ('fair', 26, 36, 45, 37, 27, 33, '34343e 6c6c78', '5c606a', 30), 'maid': ('fair', 27, 38, 47, 39, 29, 35, '5a2814 9c5426', '7a3c1c', 33),
    'wiz': ('pale', 27, 36, 42, 35, 28, 33, '6c200c e06020', '10101c', 31), 'pip': ('warm', 27, 37, 53, 46, 28, 34, '4a200c 9c5420', '6a3414', 31), 'baker': ('fair', 26, 37, 48, 40, 27, 34, '5a2c14 a05c28', '6a3014', 31)}
MOUTH = {'maid': lambda x, y: [(x - 1, y), (x + 2, y)], 'red': lambda x, y: [(x + 2, y)], 'her': lambda x, y: [(x + 2, y)], 'bec': lambda x, y: [(x - 1, y), (x + 2, y)], 'lamp': lambda x, y: [(x + 2, y)], 'him': lambda x, y: [(x + 2, y)], 'smith': lambda x, y: [(x - 2, y), (x + 2, y), (x - 1, y + 1)], 'queen': lambda x, y: [(x - 1, y), (x + 2, y)], 'baker': lambda x, y: [(x - 1, y), (x + 2, y)]}      # the corners of a smile
MEN = ('him', 'smith', 'bard', 'wiz', 'knight', 'pip')
INK = '24121a'
def face(o, k, kind):
    sk, x0, x1, chin, ey, a, b, iris, brow, mo = FACE[k]; s = [hexc(c) for c in SKIN[sk].split()]; o = o.copy(); beard = k == 'knight'
    for y in range(ey, chin + 1):
        t = 0 if beard else max(0, y - (chin - 3)); l = x0 + [0, 0, 1, 3][t]; r = x1 - [0, 1, 2, 3][t]
        for x in range(l, r + 1): o[y, x] = s[3]
        o[y, r] = s[2]
        if t >= 2: o[y, r - 1] = s[2]
    o[ey, x0:x1 + 1] = s[2]                                        # the shade of the fringe or the hat
    if not beard: o[chin, x0 + 3:x1 - 2] = s[2]
    D = lambda c, *p: [o.__setitem__((y, x), hexc(c) if isinstance(c, str) else c) for x, y in p]; i0, i1 = iris.split(); e = (a, a + 1, b, b + 1); tall = 3 if beard or k == 'smith' else 4
    if kind == 'A':
        D(INK, *[(x, ey + j) for x in e for j in range(tall)])
        if not beard: D('f4a08a', (a - 1, ey + tall + 1), (a, ey + tall + 1), (b + 1, ey + tall + 1), (min(b + 2, x1 - 1), ey + tall + 1))
    else:
        lady = k not in MEN; D(INK, *[(x, ey) for x in e]); D(INK if lady else s[2], (a - 1, ey + lady), (b + 2, ey + lady))
        D(i0, *[(x, ey + 1) for x in e]); D(i1, *[(x, ey + 2) for x in e])
        if tall == 4: D(i0, *[(x, ey + 2) for x in (a + 1, b + 1)]); D(i1, *[(x, ey + 3) for x in e])
        D('fff8ee', (a, ey + 1), (b, ey + 1))
        if not beard:
            D('f4a08a', (a - 1, ey + tall + 1), (min(b + 2, x1 - 1), ey + tall + 1)); D('b02838' if k == 'red' else 'c8604c', (mo, chin - 1), (mo + 1, chin - 1)); D('c02434', *((mo, chin - 1), (mo + 1, chin - 1), (mo + 2, chin - 2), (mo, chin - 2)) if k == 'red' else ()); D('b02838' if k == 'red' else 'd88060', *MOUTH.get(k, lambda x, y: [])(mo, chin - 2))
            if k in ('bard', 'pip'): D('9c2c2c', (mo - 1, chin - 2), (mo, chin - 1), (mo + 1, chin - 1), (mo + 2, chin - 2)); D('fff8ee', (mo, chin - 2), (mo + 1, chin - 2))
            if k in ('wiz',): D('9c3c34', (mo - 1, chin - 1), (mo, chin - 1), (mo + 1, chin - 1), (mo + 2, chin - 2))
    if k == 'smith': D(brow, *[(x, ey - 2) for x in (a - 1, a, a + 1, b, b + 1, b + 2)])
    if k == 'wiz': D(brow, (a - 1, ey - 2), (a, ey - 2), (a + 1, ey - 1), (b, ey - 1), (b + 1, ey - 2), (b + 2, ey - 2))
    if k in ('him', 'pip'): D(brow, (a - 1, ey - 2), (a, ey - 2), (a + 1, ey - 2), (b, ey - 2), (b + 1, ey - 2), (b + 2, ey - 2))
    if beard: D('e8e6e2', (a - 1, ey - 1), (a, ey - 1), (a + 1, ey - 1), (b, ey - 1), (b + 1, ey - 1), (b + 2, ey - 1)); D(s[1], (31, ey + 3), (32, ey + 3))
    return o
# ---- by hand, dot by dot
PEN = dict(k='24121a', K='3a1c14', b='6a3418', B='a05a28', t='cf8a48', c='f0c890', w='fff0d4', W='fffaf0', d='c49c78', g='a86c1c', G='f0b838', Y='ffe88c', O='ff9a30', s='4a5060', S='98a0b0', L='d8dce4', u='141c40', U='2a3c80', v='4a68b4', V='90acdc', r='5a141c', R='a83030', q='d8584c', p='ffca98', P='f4a876', o='d07a4c', j='4a2a26', J='70463a', n='1c4a50', N='2c8c84', m='74c4b0', e='1a2c16', E='42682a', f='7ca44a', M='8e1c26', Q='b02830', **{'6': 'ece4d8', '7': 'c4bcb4', '8': '9c948e', '9': '706862', '0': '4c4440', '1': '3a1016', '2': '641a1c', '3': '8c2a20', '4': 'b04028', '5': 'cc5c38'})
def P(o, x, y, *rows):
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c == '_': o[y + j, x + i] = 0
            elif c != '.': o[y + j, x + i] = hexc(PEN[c])
    return o
def recolour(o, m, to, lo=None, hi=None):
    r = np.array([hexc(c)[:3] for c in to.split()]); L = lab(o[..., :3])[..., 0]; m = m & (o[..., 3] > 0)
    if not m.any(): return o
    lo = np.percentile(L[m], 5) if lo is None else lo; hi = np.percentile(L[m], 95) if hi is None else hi; o[..., :3][m] = r[np.clip(((L[m] - lo) / (hi - lo + 1e-6) * len(r)).astype(int), 0, len(r) - 1)]; return o
LAMP = ('.kkk.', 'k...k', '.gGg.', 'gkkkg', 'kYWYk', 'kYWYk', 'kOYOk', 'gGGGg')
def box(x0, y0, x1, y1): Y, X = np.mgrid[:H, :W]; return (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
def boots(o, x, y, cuff=True, trousers=False):
    """Two legs standing, seen from the front, apart by a dark line: bare or in trousers above, a turned down cuff, the boot, the toe to the outside."""
    return P(o, x, y, '.KctttK.KctttK.', '.KBttBK.KBttBK.', '..KbbbK.KbbbK..', '..KtBbK.KtBbK..', '..KtbbK.KBbbK..', '..KBBbK.KBBbK..', '.KtBBbK.KbbBbK.', 'KtBBbbK.KBtBBbK', 'kkkkkkk.kkkkkkk')
def hand(k, o):
    L_ = lab(o[..., :3]); hue = np.degrees(np.arctan2(L_[..., 2], L_[..., 1])); ch = np.hypot(L_[..., 1], L_[..., 2]); LL = L_[..., 0]; m = o[..., 3] > 0; dot = lambda c, *p: [o.__setitem__((y, x), hexc(PEN.get(c, c))) for x, y in p]
    if k == 'her':
        o[box(12, 65, 24, 80)] = 0; o[box(0, 65, 63, 91)] = 0; P(o, 25, 65, '.KppPoKKppPoK..', '.KppPoKKppPoK..', '.KpPPoK.KpPoK..', '..KPPoK.KPoK...', '..KPooK.KooK...'); boots(o, 24, 70); o[78:80] = 0; P(o, 24, 78, 'KtBBbbK.KBtBBbK', 'kkkkkkk.kkkkkkk'); P(o, 17, 65, *LAMP); dot('P', (20, 64), (21, 64)); dot('K', (19, 64), (22, 64))
        P(o, 29, 46, 'rRqRRr', '.RqRr.', '..Rr..', '..r...'); dot('Y', (27, 27), (28, 26), (29, 26), (36, 26), (37, 27), (38, 27)); dot('c', (31, 54), (32, 55), (31, 56))
    if k == 'him':
        o[box(14, 63, 23, 70)] = 0; P(o, 18, 63, *LAMP); recolour(o, box(19, 46, 25, 55) & (LL > 60), 'c49c78 f0c890 fff0d4'); recolour(o, box(39, 46, 46, 55) & (LL > 60), 'a87850 d8b488 f8e0b8'); P(o, 28, 45, 'RqRRRr', '.RqRr.', '..Rr..', '..rr..', '..r...'); recolour(o, (box(17, 56, 25, 63) | box(40, 57, 47, 63)) & (LL > 55), 'd07a4c f4a876 ffca98'); dot('G', (31, 57), (32, 57), (31, 58), (32, 58)); dot('G', (32, 51), (32, 54)); dot('G', (38, 60))
    if k == 'bec':
        arc = [(24, 31), (25, 30), (26, 29), (27, 28), (28, 28), (29, 27), (30, 27), (31, 27), (32, 27), (33, 27), (34, 27), (35, 28), (36, 28), (37, 29), (38, 30), (39, 31)]
        dot('G', *arc); dot('g', *[(x, y + 1) for x, y in arc]); dot('Y', (29, 27), (30, 27), (31, 27)); dot('G', (25, 42), (25, 43), (38, 42), (38, 43)); dot('G', (30, 48), (31, 49), (32, 49), (33, 48)); dot('Y', (31, 50), (32, 50)); dot('G', (28, 57), (29, 58), (30, 58), (31, 59), (32, 59), (33, 58), (34, 58), (35, 57))
        for x in range(19, 45):
            if m[77, x] and LL[77, x] < 60: o[77, x] = hexc(PEN['G' if x % 3 else 'g'])
        for y in range(62, 77):
            r = [x for x in range(26, 40) if LL[y, x] > 72 and m[y, x]]
            if r and r[-1] - r[0] > 1: dot('G' if y % 4 else 'g', (r[0], y), (r[-1], y))
        dot('G', (31, 76), (32, 76), (31, 78), (32, 78))
    if k == 'smith':
        recolour(o, box(12, 42, 25, 57) & (LL > 60) & (hue > 62), 'c49c78 f0c890 fff0d4'); o[box(44, 34, 60, 46)] = 0; P(o, 24, 60, 'KbBb......', '.KbkkkkkK.', '..kLLSSSsk', '..kLSSSssk', '..kSSSsssk', '..kSsssssk', '...kkkkkk.'); dot('G', (34, 56), (35, 56), (34, 57), (35, 57)); dot('g', (30, 57), (40, 57))
    if k == 'bard':
        recolour(o, m & (box(20, 24, 45, 47) & ~box(25, 34, 36, 45)) & (hue > 10) & (hue < 62) & (LL < 84), '4a1e12 74381a a05a28 cc8440 eab068', 28, 78)
        o[box(45, 30, 63, 52)] = 0; o[box(46, 0, 63, 20)] = 0
        for i in range(13): dot('t', (39 + i, 49 - i * 2 // 3)); dot('b', (39 + i, 50 - i * 2 // 3)); dot('k', (39 + i, 51 - i * 2 // 3)) if i > 7 else 0; dot('k', (39 + i, 48 - i * 2 // 3)) if i > 7 else 0
        P(o, 49, 37, '..kkkkk', '.kBttBk', '.kBbbBk', 'kkbKKk.', '.kbBk..', '..kk...'); dot('k', (28, 55), (29, 55), (28, 56), (29, 56));  o[box(37, 14, 52, 29) & (Y_ < 29) & ((X_ > 41) | (Y_ < 24))] = 0; P(o, 37, 17, '...kkkk...', '..kWWLLk..', '.kWLLLSSk.', 'kWLSSLLLSk', 'kLSkkSSLLk', '.kk..kkSSk', '.......kk.')
    if k == 'red':
        gr = m & (box(8, 40, 24, 66) | box(37, 32, 48, 58)) & (ch < 5) & (LL < 60); recolour(o, gr, '641a1c 8c2a20')
        P(o, 24, 31, '.....1111221..', '...11233443321', '..12344.443321', '.12344...43321', '.2344.....4322', '2344.......432', '234........432', '34..........32')          # the fringe, parted
        P(o, 15, 27, '...kGk.....', '...kGk.....', '.kkGYGkk...', '.kGYWYGk...', '..kGYGk....', '..kGkGk....', '..kk.kk....')
        P(o, 21, 47, '....KoooooooK....', '..KpPoPPPPoPPK...', '.KppPppppppPPoK..', '.KpPrppppppRPPoK.', '.KpPrRppppRRrKPoK', 'KppKrRRrrRRrrKoPK', 'KpPKrRrGrRRrrKoPK', 'KpPKrRRrrRrrrKPoK', 'KpPKrrRrGrRrrPoKK', 'KpKKkrRrrRrkkoPK.', 'KpK.krRrGRrkKpK..', '...krRrRrRrRrrk..')
        for x in range(14, 43):                                  # the lace of the hem
            for y in range(72, 63, -1):
                if m[y, x] and not m[min(y + 1, H - 1), x] or (y in (70, 71) and m[y, x] and LL[y, x] < 60 and ch[y, x] < 50 and not (25 < x < 38) and not m[y + 1, x]): dot('c8606c' if x % 2 else '8c2a3c', (x, y)); break
        o[72:, 14:44] = 0; o[box(24, 68, 38, 91)] = 0; P(o, 24, 66, *['rrrkrrkrrrkrrrk'] * 3, 'krrkrkrrrkrrrkk', '.krrkkrrkkrrkk.', '..kkk..kk.kk...')
        P(o, 24, 65, 'rRrRRrrRRrrRrr', 'krpPPrrPPPrkrr', '.krPPokpPPokkr', '..kJJjkJJJjk..', '..kJjjkJJjjk..', '...kJjkJJjk...', '...kJjJJjjk...', '...kjJJJjk....', '..kjkJJjk.....', '.kjJkJJjk.....', 'kjJjkJJjk.....', 'krrkkrJjk.....', 'kRrk.krRrk....', 'kkkk.krRrrk...', '......kkkkk...')
    if k == 'lamp':
        o[box(10, 58, 22, 76) & (X_ < 21)] = 0; P(o, 15, 56, '.kWWWLk.', '.kWWLLk.', '.kNmNnk.', '..kkkk..', '..KppoK.', '..KpPoK.', '..KPPoK.'); P(o, 16, 63, 'k.kk.k', '.kSSk.', 'kSLSsk', 'kYWWYk', 'kYWWYk', 'kYWYOk', 'kOYYOk', 'kSSssk', '.kkkk.'); P(o, 15, 29, '.WW.WW', 'WWGWWS', '.WWWWS', 'NWWGWn', 'NnW.nN', '.Nn.Nn', '..N..n'); dot('G', (31, 49), (32, 49), (31, 50)); P(o, 23, 76, 'kpPk..kpPk', 'kWNk..kWNk', 'kWWLk.kWWLk', 'kkkkk.kkkkk')
        dot('G', (25, 66), (25, 67), (25, 68), (25, 69), (25, 70), (24, 68), (26, 68))
    if k == 'knight':
        me = m & (ch < 9) & (Y_ > 33) & ~(box(27, 34, 37, 48)); q = np.where(me, LL, 0.); q = nd.gaussian_filter(q, .8) / np.maximum(nd.gaussian_filter(me * 1., .8), .2); lo, hi = np.percentile(q[me], (8, 92)); r = np.array([hexc(PEN[c])[:3] for c in '009987'], float); o[..., :3][me] = r[np.clip((q[me] - lo) / (hi - lo) * 6, 0, 5).astype(int)]; o = outline(o)
        P(o, 24, 22, '......kkkkkk......', '....kk667778kk....', '...k6667777889k...', '..k666777777889k..', '..k667777777889k..', '.k66777777778899k.', '.k77666667777889k.', '.k67k6k6k7k7k889k.', '.k67k6k6k7k7k889k.', '.k777777788888990k', '..k9999999999k990k')
        P(o, 26, 38, '87667778878', '76677787788', '67667778889', '.6767787889', '.667678789.', '..66777889.', '..6767889..', '...67789...', '....779....'); dot('9', (29, 40), (30, 40), (31, 40), (32, 40)); dot('o', (30, 39), (31, 39))
        P(o, 39, 36, '...kkkkk.......', '.kk66777kk.....', 'k6677777889k...', 'k67777778889k..', 'k999999999990k.', '.k6677777889k..', '.k9999999990k..', '..k667777889k..', '..k999999990k..', '...k6777889k...', '...k9999990k...')
        P(o, 41, 47, '.kkkkkkkkkkk.', 'k66677777788k', 'k7RRRRRRRRr8k', 'k7RcRcRcRRr8k', 'k7RcccccRRr8k', 'k7RRcccRRrr8k', 'k7RRckcRRrr8k', 'k7RRckcRRrr9k', 'k7RcccccRrr9k', '.k7RRRRRRr9k.', '.k7RRRRRrr9k.', '..k7RRRrr9k..', '...k7Rrr9k...', '....k799k....', '.....kkk.....')
        P(o, 20, 42, '...kkkk', '..k667k', '.k6778k', '.k9999k', '.k6778k', '.k6789k', '.k9999k', '.k6778k', '..k678k')
        P(o, 22, 50, '.k6778kk..kk6778k', '.k67789kkkk67788k', '..k6789677867789k', '...k99k6778k99kk.', '......k9999k.....'); P(o, 26, 57, 'k6777788k', '.kkkkkkk.'); P(o, 28, 55, 'kBBk', 'kBbk')
        for y in range(59, 79): dot('7' if y < 77 else '8', (29, y)); dot('6', (30, y)); dot('k', (28, y), (31, y)) if y < 78 else 0
        for bx in (box(20, 75, 27, 80), box(38, 75, 48, 80)): recolour(o, m & bx & (LL > 14), '3a1c14 6a3418 a05a28')
        dot('k', (30, 79), (29, 79)); dot('G', (36, 56), (37, 56)); dot('g', (36, 57), (37, 57))
    if k == 'queen':
        recolour(o, box(33, 23, 48, 33) & (ch > 4) & (LL < 90), '5c606a 80848c a4a6ac c8c8ca')
        o[box(24, 10, 42, 23)] = 0; P(o, 26, 18, '......G.......', '.....GYG......', '.G...gGg...G..', '.Yg.gGRGg.gY..', 'gGGgGYGYGgGGg.', 'gYGGYGGGYGGYg.', 'gGqGgGGGgGqGg.', '.gGGggggggGg..', '..kggkkkkggk..')
        o[box(40, 46, 50, 54) & (ch > 12)] = 0
        P(o, 22, 47, '......MQWWQM........', '..kQQQMWWWWMQQQk....', '.kQqQQMQWWQQMQQMk...', '.kQqQMkQQGQQkMQMrk..', '.kQQMkrQQQQQMkMQMk..', '.kQQMkrMQGQMMkMQMk..', '.kQQk.rMQQQMrkkQMk..', 'kQQMk.rrMGMMrkkQMrk.', 'kQMMk.rMMQMMrkkQQMk.', 'kQMrkGrMQGQMrGkkQMk.', 'kMMkQMGGMQMGGQMkMMk.', 'kGGkQMMQGYGQMQMkGGk.', 'kpPkQMMMQGQMMQMkpPk.', '.kkMQMMMMQMMQQMMkk..')
        dot('G', (39, 43), (39, 44), (25, 43), (25, 44)); recolour(o, box(35, 61, 42, 64) & (hue > 40) & (LL > 50), '6e1420 8e1c26')
        for x in range(21, 51):
            if m[76, x]: dot(('G', 'g', '', 'G')[x % 4] or 'b02830', (x, 76 - (x % 4 == 1)))
    if k == 'maid':
        dot('G', (36, 60), (35, 61), (37, 61), (36, 62), (36, 63), (37, 64), (36, 65), (36, 66)); dot('g', (36, 61), (37, 63), (35, 66)); dot('d', (26, 65), (27, 66), (28, 66), (29, 66), (30, 66), (31, 65), (26, 64), (31, 64)); dot('W', (30, 49), (31, 50), (32, 49), (33, 49)); dot('v', (31, 49)); o[box(42, 47, 50, 50)] = 0
        for i, x in enumerate(range(23, 41)):
            if m[72, x]: dot('W' if i % 3 else 'd', (x, 72))
    if k == 'wiz':
        o[box(0, 14, 21, 33)] = 0; P(o, 8, 19, '..SLLS....', '.LLssSS...', 'LLkkkkSS..', 'LkUvVkkSs.', 'LkvVWvkkSs', 'SkUvVUkkSs', 'SSkUUkkkSs', '.SSkkkkSs.', '..SSSSSs..', '....k98k..', '.....k98k.', '.....k98k.', '......k98k', '......k98k'); o[box(0, 33, 24, 45)] = 0; o[box(24, 33, 25, 40)] = 0; P(o, 20, 30, 'uUUU', '.uuuu')
        for i in range(14): P(o, 14 + i // 2, 32 + i, 'k98k'); P(o, 20, 45, '.kkkkk.', 'kpppPok', 'kPpPPok', 'kpPPPok', '.kkkkk.', '.SLLSs.', 'kUUuuuk')
        dot('S', (26, 57), (27, 58), (29, 59), (31, 59), (33, 58), (34, 57))
    if k == 'pip':
        for i in range(9): dot('b', (31 + i, 57 + i)); dot('B', (32 + i, 57 + i))
        dot('t', *[(x, 65) for x in range(25, 34)]); dot('b', *[(x, 66) for x in range(25, 34, 2)]); dot('t', (29, 67), (29, 68), (31, 67)); dot('G', (42, 66), (42, 67)); dot('B', (40, 58), (41, 58), (40, 59), (41, 59)); dot('b', (39, 59)); dot('f', (31, 55), (34, 55)); dot('E', (32, 56), (33, 56))
    if k == 'her_back': o[box(41, 64, 52, 72)] = 0; dot('p', (44, 62), (45, 63)); P(o, 44, 65, *LAMP); dot('G', (41, 60))
    if k == 'him_side':
        recolour(o, box(25, 34, 36, 45) & (LL > 62), 'dc9468 f4a876 ffca98 ffca98', 62, 92)
        o[box(0, 50, 22, 71)] = 0; o[box(18, 50, 25, 57) & (o[..., 3] > 0) & (LL > 60)] = 0; P(o, 14, 52, '..........KK.', '........KKppK', '.....KKKppPPK', '..KKKpppPPPoK', '.KpppPPPPooK.', '.KpPPooooKK..', '.KPooKKKK....', '..KKK........'); o[box(20, 70, 63, 91)] = 0
    if k == 'him_back': o[box(38, 64, 47, 71)] = 0; o[box(43, 50, 47, 60)] = 0; P(o, 40, 64, *LAMP); recolour(o, box(19, 46, 24, 56) & (LL > 60), 'c49c78 f0c890 fff0d4'); recolour(o, box(36, 46, 42, 56) & (LL > 60), 'a87850 d8b488 f8e0b8'); recolour(o, (box(19, 57, 23, 62) | box(37, 57, 44, 64)) & (LL > 55), 'd07a4c f4a876 ffca98'); P(o, 28, 46, 'rRqRr', '.RrRr', '..r..'); dot('G', (24, 60))
    return o
def bits(o, least=6):
    o = o.copy(); l, n = nd.label(o[..., 3] > 0, np.ones((3, 3)))
    for i in range(1, n + 1):
        if (l == i).sum() < least: o[l == i] = 0
    return o
def ban(k):
    """The list without what would pull steel and silver to pink, or blue cloth to grey."""
    L = lab(CAST); c = np.hypot(L[:, 1], L[:, 2]); h = np.degrees(np.arctan2(L[:, 2], L[:, 1])); bad = np.zeros(len(L), bool)
    if k in ('knight', 'queen', 'maid', 'lamp'): bad |= (c > 1.2) & (c < 6.5) & (np.abs(h - 40) < 42) & (L[:, 0] > 45) & (L[:, 0] < 86)
    if k == 'maid': bad |= (c < 5) & (L[:, 0] > 38) & (L[:, 0] < 72)
    if k in ('him', 'him_back'): bad |= (c < 1.5) & (L[:, 0] > 38) & (L[:, 0] < 62)
    return CAST[~bad]
def make(k, kind='B'):
    o = base(k); o = shift(o, np.full((H, W), 4.)) if k == 'wiz' else o; o = light(o, chinof(k)); o = snap(o, ban(k)); o = specks(o); o = bits(outline(o)); o = hand(k, o)
    if k in FACE: o = face(o, k, kind)
    return bits(o)
# ---- walking. One stride is eight frames: contact, down, passing, up, and the same on the other foot. The ground goes by STEP dots a frame, and the foot that carries the weight goes with it.
STEP = 4
#            top of the cuff, lowest row, rows of sole we see, sideways from its own hip (towards the middle is minus), raised off the ground; the ball of the foot on the ground, while it's down
LEG = [(64, 71, 1, -1, 0, 66), (67, 75, 1, -1, 0, 70), (70, 79, 1, -1, 0, 74), (72, 82, 2, -1, 0, 78), (71, 82, 5, 0, 0, 82), (69, 80, 6, 0, 1, None), (66, 75, 5, 1, 1, None), (64, 70, 3, 0, 1, None)]
BOB = [1, 1, 0, 0] * 2; HIP = [0, -1, -1, 0, 0, 1, 1, 0]; ARM = [-1, 0, 1, 1, 1, 0, -1, -1]
LEGINK = {'her': ('p', 'P', 'o', 'K'), 'him': ('64748c', '4a586e', '323c50', '1a1e2c')}
def ink(c): return hexc(PEN.get(c, c))
def bar(o, y, x0, x1, *c, edge='K'):
    """One row of a round thing: outline, light, middle, shade, outline."""
    if y >= H: return
    n = x1 - x0 - 1
    for i, x in enumerate(range(x0, x1 + 1)): o[y, x] = ink(edge) if x in (x0, x1) else ink(c[min(len(c) - 1, int((i - 1) / max(n, 1) * len(c)))])
def backleg(o, who, side, f, hem, hip):
    """A leg from behind: thigh or trouser, the turned down cuff, the boot, and the sole as the heel comes up."""
    yc, yb, ns, dx, up, _ = LEG[f]; cx = MID + side * (4 if who == 'her' else 5) - (side < 0) + side * dx; l, m, d, e = LEGINK[who]; w = 3
    for y in range(hem, yc): t = (y - hem) / max(1, yc - hem); x = int(round((MID + side * (4 if who == 'her' else 4) - (side < 0) + hip) * (1 - t) + cx * t)); bar(o, y, x - w + (side > 0) * 0, x + w, l, m, m, d, edge=e)
    big = ns >= 4; top = yb - ns + 1
    for y in range(yc, top):
        r = y - yc
        if r < 2: bar(o, y, cx - 3, cx + 4, *(('c', 't', 't', 'B') if r == 0 else ('t', 'B', 'B', 'b')))
        else: low = top - y <= 2; bar(o, y, cx - 2 - low, cx + 3 + low * (side > 0) , *(('t', 'B', 'B', 'b') if r % 3 else ('B', 'b', 'b', 'K')))
    if not big:
        for i, y in enumerate(range(top, yb + 1)): bar(o, y, cx - 3, cx + 3 + (side > 0), 'k' if i == ns - 1 else 's' if who == 'him' else 'b', edge='k')
    else:   # the sole turned to us, the heel at the top, the toe on the ground
        a, b = ('S', 's') if who == 'him' else ('B', 'b'); wide = [2, 3, 3, 3, 3, 2, 2][:ns]; wide[-1] = 2
        for i, y in enumerate(range(top, yb + 1)):
            c = ('k',) if i == ns - 1 else (a, a, b) if i < 2 else ('k', 'k') if i == 2 else (b, b, 's' if who == 'him' else 'K'); bar(o, y, cx - wide[i], cx + wide[i] + 1, *c, edge='k')
    return o
FREE = [3, 3, 2, 0, -1, -1, 0, 2]          # how much of the free arm we see: swung back to us it's long and low, swung ahead it's short
def freearm(o, who, i, dy):
    """The arm without the lantern swings against the leg on its side."""
    n = FREE[i]; x, y = (18, 53) if who == 'her' else (19, 56); x -= n > 1; y += dy; n += 6 if who == 'her' else 4
    if who == 'her': P(o, x, y, '.kwd.', 'kwcdk', 'kcddk')
    for j in range(n): P(o, x, y + 3 * (who == 'her') + j, 'KpPK' if j else 'KPoK')
    P(o, x, y + 3 * (who == 'her') + n, *(('KpPoK', 'KPPoK', '.KKK.') if FREE[i] > 1 else ('KPoK', '.KK.'))); return o
def slid(o, y0, y1, dx):
    q = o.copy(); q[y0:y1] = np.roll(o[y0:y1], dx, 1); return q
def away(who):
    """Both heroes from behind, walking up the screen: his and her own backs off the sheets, every leg drawn here."""
    o = make(who + '_back'); hem = 64 if who == 'her' else 61; L = lab(o[..., :3]); lx, ly = (44, 65) if who == 'her' else (40, 64); up = o.copy(); up[box(lx, ly, lx + 6, ly + 8)] = 0
    if who == 'him': up[box(18, 57, 21, 64)] = 0; up[62:] = 0; keep = o.copy(); keep[~(box(22, 61, 29, 66) & (np.arange(W)[None] < 29))] = 0; b = box(22, 57, 29, 63); up[62:64][b[62:64]] = o[62:64][b[62:64]]; up[61:, 30:] = 0
    else: up[65:] = 0
    out = []
    for i in range(8):
        a = np.zeros_like(o); L_, R_ = i % 8, (i + 4) % 8; hip = HIP[i]; legs = sorted([(-1, L_), (1, R_)], key=lambda t: LEG[t[1]][1])
        for s, f in legs:
            if LEG[f][4]: g = backleg(np.zeros_like(o), who, s, f, hem - 2, hip); g[..., :3] = shift(g, np.full((H, W), -9.))[..., :3]; w = g[..., 3] > 0; a[w] = g[w]       # the foot in the air is ahead or behind, in the shade of the hem
            else: backleg(a, who, s, f, hem - 2, hip)
        if who == 'her': freearm(a, who, i, BOB[i])
        b = up.copy(); b = slid(b, 58 if who == 'her' else 57, 70, hip); late, later = HIP[(i - 1) % 8], HIP[(i - 2) % 8]
        if who == 'her': b = slid(b, 46, 52, late); b = slid(b, 52, 58, later)
        else: b = slid(b, 46, 57, -hip)
        q = np.zeros_like(b); q[BOB[i]:] = b[:H - BOB[i]]; m = q[..., 3] > 0; a[m] = q[m]
        if who == 'him': freearm(a, who, i, BOB[i])
        dy = ARM[(i - 1) % 8]; P(a, lx, ly + BOB[i] + dy, *LAMP); P(a, lx + 1, ly + BOB[i] + dy - 2, 'KpPK', 'KPoK'); out.append(bits(a))
    return out
#         ankle against the hip (they look and go left), height over the ground, how far the foot is tipped (toe up is minus)
PACE = [(-7, 0, -22), (-3, 0, 0), (1, 0, 0), (5, 0, 8), (8, 3, 48), (7, 6, 62), (0, 5, 28), (-6, 3, -8)]
def sideleg(o, who, f, hem, hip, far):
    """A leg from the side: hip, knee and ankle, trousers or a bare thigh, the boot with its cuff, the foot tipped as it lands and leaves."""
    import math
    ax, up, tip = PACE[f]; hy = hem - 3; ay = FOOT - 4 - up; hx = MID + hip + (1 if far else 0); ax += MID + (1 if far else 0); l1, l2 = (8.4, 9.2) if who == 'her' else (9.8, 10.4); dx, dy = ax - hx, ay - hy; dd = min(math.hypot(dx, dy), l1 + l2 - .01); a = math.acos((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd)); t = math.atan2(dy, dx) + a; kx, ky = hx + l1 * math.cos(t), hy + l1 * math.sin(t)
    Y, X = np.mgrid[:H, :W].astype(float); lay_ = {}
    def seg(x0, y0, x1, y1, r0, r1):
        vx, vy = x1 - x0, y1 - y0; n = vx * vx + vy * vy + 1e-6; u = np.clip(((X - x0) * vx + (Y - y0) * vy) / n, 0, 1); px_, py_ = X - x0 - u * vx, Y - y0 - u * vy; r = r0 + (r1 - r0) * u; s = (px_ * vy - py_ * vx) / math.sqrt(n); return np.hypot(px_, py_) <= r, s / r, u
    thigh, st, ut = seg(hx, hy, kx, ky, 3.3 if who == 'her' else 3.5, 2.9); shin, ss, us = seg(kx, ky, ax, ay, 2.9, 2.5); c, s_ = math.cos(math.radians(tip)), math.sin(math.radians(tip)); u_ = -(X - ax) * c + (Y - ay) * s_; v_ = (X - ax) * s_ + (Y - ay) * c      # along the foot to the toe, and down through the sole
    foot = (u_ > -2.7) & (u_ < 5.6) & (v_ > -2.2) & (v_ < 3.6) & ~((u_ > 2.2) & (v_ < .3)) & ~((u_ > 4.4) & (v_ < 1.2)); m = thigh | shin | foot; q = np.zeros((H, W, 4), np.uint8); l, md, d, e = LEGINK[who]; skin = [l, md, d]; boot = ['t', 'B', 'b']
    top = 0.12 if who == 'her' else .42
    for y, x in zip(*np.where(m)):
        if foot[y, x]: k = 's' if v_[y, x] > 2.5 and who == 'him' else 'K' if v_[y, x] > 2.5 else 'b' if u_[y, x] < -1.2 or v_[y, x] > 1.7 else 't' if v_[y, x] < .9 and u_[y, x] > 1 else 'B'
        elif shin[y, x] and us[y, x] > top: v = ss[y, x]; k = ('c' if v < .3 else 't') if us[y, x] < top + .13 else boot[0 if v > .35 else 1 if v > -.35 else 2]
        elif shin[y, x]: v = ss[y, x]; k = skin[0 if v > .35 else 1 if v > -.35 else 2]
        else: v = st[y, x]; k = skin[0 if v > .35 else 1 if v > -.35 else 2]
        q[y, x] = ink(k)
    if far: q = shift(q, np.full((H, W), -9.)); q[..., 3] = m * 255
    p = np.pad(m, 1); rim = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); q[rim] = ink('K' if who == 'her' else 'k'); q[FOOT:] = 0; w = q[..., 3] > 0; o[w] = q[w]; return o
def sideface(o, who, kind):
    x, y, x1, chin = (26, 37, 32, 45) if who == 'her' else (27, 35, 34, 43); ir = FACE[who][7].split(); D = lambda c, *p: [o.__setitem__((yy, xx), ink(c)) for xx, yy in p]
    if kind == 'A': D('k', *[(x, y + j) for j in range(4)], *[(x + 1, y + j) for j in range(4)])
    else: D('k', (x, y), (x + 1, y), (x + 2, y)); D(ir[0], (x, y + 1), (x + 1, y + 1), (x + 1, y + 2)); D(ir[1], (x, y + 2), (x, y + 3), (x + 1, y + 3)); D('W', (x + 1, y + 1)); D('c8604c', (x - 1, y + 6))
    D('f4a08a', (x + 2, y + 5)); return o
def along(who, kind='B', legs=True):
    """Walking left, from the side: the same eight frames, the same ground."""
    o = make(who + '_side'); o = sideface(o, who, kind); hem = 65 if who == 'her' else 60; up = o.copy(); up[hem if who == 'her' else hem + 1:] = 0; lx, ly = SIDELAMP[who]; out = []
    for i in range(8):
        a = np.zeros_like(o); near, far = i, (i + 4) % 8; sideleg(a, who, far, hem, 0, True); sideleg(a, who, near, hem, 0, False); b = up.copy(); late = HIP[(i - 1) % 8]
        if who == 'her': b = np.where(((X_ > 36) & (Y_ > 42) & (Y_ < 58))[..., None], slid(b, 43, 58, max(0, late)), b)
        q = np.zeros_like(b); q[BOB[i]:] = b[:H - BOB[i]]; m = q[..., 3] > 0; a[m] = q[m]; P(a, lx + ARM[(i - 1) % 8], ly + BOB[i], *LAMP); out.append(bits(a))
    return out
SIDELAMP = {'her': (28, 63), 'him': (14, 60)}
#        top of the cuff, lowest row, raised: the foot that's down goes up the screen now
TOWARD = [(72, 84, 0), (71, 80, 0), (68, 76, 0), (65, 72, 0), (64, 69, 0), (64, 69, 1), (66, 73, 1), (70, 81, 1)]
def frontleg(o, who, side, f, hem, hip):
    yc, yb, up = TOWARD[f]; dx = -1 if f < 4 else 0; cx = MID + side * (4 if who == 'her' else 5) - (side < 0) + side * dx; l, m, d, e = LEGINK[who]
    for y in range(hem, yc): t = (y - hem) / max(1, yc - hem); x = int(round((MID + side * 4 - (side < 0) + hip) * (1 - t) + cx * t)); bar(o, y, x - 3, x + 3, l, m, m, d, edge=e)
    for y in range(yc, yb + 1):
        r, q = y - yc, yb - y
        if r < 2: bar(o, y, cx - 3, cx + 4, *(('c', 't', 't', 'B') if r == 0 else ('t', 'B', 'B', 'b')))
        elif q == 0: bar(o, y, cx - 3 - (side < 0), cx + 3 + (side > 0), 's' if who == 'him' else 'K', edge='k')
        elif q < 4: bar(o, y, cx - 3 - (side < 0) * (q < 3), cx + 3 + (side > 0) * (q < 3), *(('c', 't', 'B', 'b') if q == 3 else ('t', 'B', 'B', 'b')))
        else: bar(o, y, cx - 2, cx + 3, *(('t', 'B', 'B', 'b') if r % 3 else ('B', 'b', 'b', 'K')))
    return o
def toward(who, kind='B'):
    """Walking down the screen, to us."""
    o = make(who, kind); hem = 65 if who == 'her' else 61; lx, ly = (17, 65) if who == 'her' else (18, 63); up = o.copy(); up[box(lx, ly, lx + 5, ly + 8)] = 0; up[hem:] = 0; out = []
    if who == 'him': b = box(35, 57, 46, 65) & (Y_ >= hem) & (X_ > 41); up[b] = o[b]
    for i in range(8):
        a = np.zeros_like(o)
        for s, f in sorted([(-1, i), (1, (i + 4) % 8)], key=lambda t: TOWARD[t[1]][1]): frontleg(a, who, s, f, hem - 2, HIP[i])
        b = slid(up, 58, 70, HIP[i])
        q = np.zeros_like(b); q[BOB[i]:] = b[:H - BOB[i]]; m = q[..., 3] > 0; a[m] = q[m]; dy = -ARM[(i - 1) % 8]; P(a, lx, ly + BOB[i] + dy, *LAMP); P(a, lx + 1, ly + BOB[i] + dy - 2, 'KpPK', 'KPoK'); out.append(bits(a))
    return out
# ---- pictures to look at
OUT_ = '/mnt/project-files/game-progress/'
BG = (91, 112, 118)
def shade(a, x, y, wide=11, deep=.72):
    """The shadow they stand in: one flat tone, longer to the right, a checkered edge where it fades."""
    Hh, Ww = a.shape[:2]; Y, X = np.mgrid[:Hh, :Ww]; r = ((X - x - 5 - (Y - y) * -1.2) / (wide + 4)) ** 2 + ((Y - y + .5) / 3.6) ** 2; m = (r < .72) | ((r < 1.08) & ((X + Y) % 2 == 0)); a[m] = np.round(a[m] * deep); return a
def stand(a, o, x, y, low=False):
    """o on the picture a with its feet at x, y."""
    q = o if low else o[:FOOT]; h, w = q.shape[:2]; x0 = x - MID; y0 = y - FOOT; Y, X = np.where(q[..., 3] > 0); k = (Y + y0 >= 0) & (X + x0 >= 0) & (X + x0 < a.shape[1]); a[Y[k] + y0, X[k] + x0] = q[Y[k], X[k], :3]; return a
def words(im, at, t, size=30, fill=(240, 234, 216)):
    from PIL import ImageDraw, ImageFont
    f = next((q for q in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',) if os.path.exists(q)), None); ImageDraw.Draw(im).text(at, t, fill=fill, font=ImageFont.truetype(f, size) if f else None)
def rowof(R, step=62, tall=78, up=4, left=36):
    a = np.zeros((tall, step * len(R) + 6, 3), np.uint8); a[:] = BG
    for i in range(len(R)): shade(a, left + i * step, tall - 7)
    for i, o in enumerate(R): stand(a, o, left + i * step, tall - 6)
    return Image.fromarray(a).resize((a.shape[1] * up, tall * up), 0)
def page(blocks, path, up=4):
    """blocks: a title or a row of pictures."""
    W_ = max(b.width for b in blocks if not isinstance(b, str)); H_ = sum(64 if isinstance(b, str) else b.height for b in blocks) + 20; im = Image.new('RGB', (W_, H_), BG); y = 10
    for b in blocks:
        if isinstance(b, str): words(im, (24, y + 14), b); y += 64
        else: im.paste(b, (0, y)); y += b.height
    im.save(path); print(path, im.size)
FROM = {'her': 'built from 110', 'him': 'built from 109', 'bec': 'built from 111', 'smith': 'built from 12', 'bard': 'built from 12', 'red': 'built from 108', 'lamp': 'built from 20', 'knight': 'built from 93', 'queen': 'built from 91', 'maid': 'built from 100', 'wiz': 'built from 51', 'pip': 'built from 99', 'her_back': 'built from 112', 'him_back': 'built from 114'}
def gardenwalk(w=180):
    """The straight walk of the castle garden off today's map, made to run on for ever: six courses of stone, a flowerbed each side, lawn between one bed and the next."""
    im = np.array(Image.open(OUT_ + 'new-style-58-the-map.png').convert('RGB'))[8:640, 308:600]; x0 = 146 - w // 2; G = im[112:208].copy(); lawn = im[177:185]
    for y in list(range(0, 15)) + list(range(65, 96)):
        for a, b in ((0, 107), (185, 292)): G[y, a:b] = lawn[(y - 65) % 8, a:b]
    G[:, :18] = G[:, 24:42]; return G[:, x0:x0 + w]
def strides(F, path, xs, view=(180, 168), foot=122, up=4, ms=30, way=1):
    """Everybody in F walking on the spot of the picture while the ground goes by, STEP dots a frame."""
    G = gardenwalk(view[0]); fr = []
    for i in range(len(G) // STEP):
        a = np.roll(np.concatenate([G] * 3), way * i * STEP, 0)[len(G):len(G) + view[1]].copy()
        for x in xs: shade(a, x, foot, 11, .8)
        for f, x in zip(F, xs): stand(a, f[i % 8], x, foot + 1, True)
        fr.append(Image.fromarray(a))
    big = Image.new('RGB', (view[0], view[1] * len(fr)))
    for i, f in enumerate(fr): big.paste(f, (0, i * view[1]))
    pal = big.quantize(255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); g = [f.quantize(palette=pal, dither=Image.Dither.NONE).resize((view[0] * up, view[1] * up), 0) for f in fr]
    g[0].save(path, save_all=True, append_images=g[1:], duration=ms, loop=0, disposal=1); print(path, len(g), 'frames', ms, 'ms'); return fr
def allways(wa, wt, ws, path, up=4, ms=30):
    """Away and towards us side by side, and from the side underneath, each over ground that goes the right way."""
    U = gardenwalk(124); S = gardenwalk(110).transpose(1, 0, 2); n = len(U) // STEP; fr = []
    for i in range(n):
        im = np.zeros((130 + 4 + 110, 252, 3), np.uint8); im[:] = (30, 28, 36)
        for F, way, x0 in ((wa, 1, 0), (wt, -1, 128)):
            a = np.roll(np.concatenate([U] * 3), way * i * STEP, 0)[len(U):len(U) + 130].copy()
            for f, x in zip(F, (45, 79)): shade(a, x, 98, 11, .8)
            for f, x in zip(F, (45, 79)): stand(a, f[i % 8], x, 99, True)
            im[:130, x0:x0 + 124] = a
        a = np.roll(np.concatenate([S] * 5, 1), i * STEP, 1)[:, 96:96 + 252].copy()
        for x in (88, 168): shade(a, x, 73, 11, .8)
        for f, x in zip(ws, (88, 168)): stand(a, f[i % 8], x, 74, True)
        im[134:] = a; fr.append(Image.fromarray(im))
    big = Image.new('RGB', (252, 244 * n)); [big.paste(f, (0, i * 244)) for i, f in enumerate(fr)]; pal = big.quantize(255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    g = [f.quantize(palette=pal, dither=Image.Dither.NONE).resize((252 * up, 244 * up), 0) for f in fr]; g[0].save(path, save_all=True, append_images=g[1:], duration=ms, loop=0, disposal=1); print(path, n, 'frames'); return fr
def sheets():
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        A = list(ex.map(make, ORDER, ['A'] * 12)); B = list(ex.map(make, ORDER, ['B'] * 12)); back = list(ex.map(make, ['her_back', 'him_back'])); wa = list(ex.map(away, ['her', 'him'])); ws = list(ex.map(along, ['her', 'him'])); wt = list(ex.map(toward, ['her', 'him'])); side = list(ex.map(make, ['her_side', 'him_side']))
    rows = lambda R: [rowof(R[i:i + 4]) for i in (0, 4, 8)]
    page(['A   Plain eyes'] + rows(A) + ['B   Drawn eyes'] + rows(B) + ['From behind'] + [rowof(back)], OUT_ + 'new-style-67-lineup-minifigures.png')
    blocks = ['Which picture each comes from']; allof = list(zip(ORDER + ['her_back', 'him_back'], B + back))
    for j in range(0, len(allof), 4):
        r = rowof([o for _, o in allof[j:j + 4]]); blocks.append(r); W4 = 62 * 4 * 4 + 24; c = Image.new('RGB', (W4, 58), BG)
        for i, (k, _) in enumerate(allof[j:j + 4]):
            a_, *b_ = FROM[k].split(', '); words(c, (52 + i * 248, 0), a_, 20); words(c, (52 + i * 248, 26), ', '.join(b_), 14)
        blocks.append(c)
    page(blocks + ['None is lifted whole. All are built from the big', 'drawings, faces, lanterns and trims by hand.', 'Walks: bodies from 112, 114, 110, 109, all legs new.'], OUT_ + 'new-style-67-marked.png')
    M_ = np.array(Image.open(OUT_ + 'new-style-58-the-map.png').convert('RGB'))[8:640, 608:900].copy(); M_[380:436, 124:168] = M_[318:374, 124:168]; J = json.load(open(OUT + 'n-people.json')); old = np.array(Image.open(OUT + 'n-people.png').convert('RGBA')); spots = [(146, 452), (102, 404), (152, 394), (124, 344), (176, 306)]; who = ['bec', 'smith', 'red', 'bard', 'lamp']; was = ['becalyn', 'smith', 'cook', 'osk', 'lampsister']; two = []
    for new in (0, 1):
        a = M_.copy()
        for x, y in spots: shade(a, x, y - 1, 9 if not new else 11, .8)
        for (x, y), k, w in sorted(zip(spots, who, was), key=lambda t: t[0][1]):
            if new: stand(a, B[ORDER.index(k)], x, y); continue
            e = J['map/' + w]; q = e['q'][0]; p = old[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; yy, xx = np.where(p[..., 3] > 0); a[yy + y - e['ay'] + q[5], xx + x - e['ax'] + q[4]] = p[yy, xx, :3]
        two.append(Image.fromarray(a[216:476]).resize((292 * 3, 260 * 3), 0))
    im = Image.new('RGB', (292 * 3, 260 * 6 + 130), (30, 28, 36)); words(im, (20, 14), 'Now'); im.paste(two[0], (0, 60)); words(im, (20, 260 * 3 + 78), 'New'); im.paste(two[1], (0, 260 * 3 + 125)); im.save(OUT_ + 'new-style-67-on-the-map.png')
    strides(wa, OUT_ + 'new-style-73-walk-away.gif', (73, 107)); allways(wa, wt, ws, OUT_ + 'new-style-73-walk-all-ways.gif')
    fr = lambda F: Image.fromarray(np.concatenate([np.concatenate([lay8(F[i]) for i in q], 1) for q in ((0, 1, 2, 3), (4, 5, 6, 7))], 0)).resize((4 * 60 * 4, 2 * 78 * 4), 0)
    page(['Away from us: 1 to 8, her', fr(wa[0]), 'Him, the same beat', fr(wa[1])], OUT_ + 'new-style-73-walk-frames.png')
    page(['From the side', fr(ws[0]), fr(ws[1]), 'Towards us', fr(wt[0]), fr(wt[1])], OUT_ + 'new-style-73-walk-other-ways.png')
    import truedots; print('dots, fails above', truedots.LIMIT, max(truedots.worst(o)[0] for o in A + B + back + side + sum(wa + ws + wt, [])))
def lay8(o):
    """One frame of a walk with the ground's lines behind it, so a foot that slides would show."""
    a = np.zeros((78, 60, 3), np.uint8); a[:] = BG; stand(a, o, 30, 70, True); return a
if __name__ == '__main__': sheets()
